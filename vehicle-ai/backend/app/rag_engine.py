import json
import logging
from typing import List, Dict, Any, Optional
import numpy as np
from sqlalchemy.orm import Session
from pypdf import PdfReader

# Optional/dynamic imports for AI services
try:
    from sentence_transformers import SentenceTransformer
except ImportError:
    SentenceTransformer = None

try:
    import google.generativeai as genai
except ImportError:
    genai = None

try:
    from openai import OpenAI
except ImportError:
    OpenAI = None

from app.models import Manual, ManualChunk, Setting
from app.config import settings

logger = logging.getLogger(__name__)

# Global local embedding model variable (lazy-loaded)
_local_embedding_model = None

def get_local_embedding_model():
    global _local_embedding_model
    if _local_embedding_model is None and SentenceTransformer is not None:
        logger.info(f"Loading local embedding model: {settings.EMBEDDING_MODEL}")
        _local_embedding_model = SentenceTransformer(settings.EMBEDDING_MODEL)
    return _local_embedding_model

def get_api_key(db: Session, key_name: str) -> str:
    """Fetch API key from database, falling back to config / environment variable."""
    record = db.query(Setting).filter(Setting.key_name == key_name).first()
    if record and record.key_value.strip():
        return record.key_value.strip()
    
    if key_name == "GEMINI_API_KEY":
        return settings.GEMINI_API_KEY
    elif key_name == "OPENAI_API_KEY":
        return settings.OPENAI_API_KEY
    return ""

def generate_embedding(text: str, db: Session) -> List[float]:
    """Generates a text embedding. Uses Gemini/OpenAI if configured, otherwise falls back to SentenceTransformers."""
    gemini_key = get_api_key(db, "GEMINI_API_KEY")
    openai_key = get_api_key(db, "OPENAI_API_KEY")

    # If Gemini is configured and we want to use Gemini embeddings
    if gemini_key and genai is not None:
        try:
            genai.configure(api_key=gemini_key)
            result = genai.embed_content(
                model="models/embedding-001",
                content=text,
                task_type="retrieval_document"
            )
            return result['embedding']
        except Exception as e:
            logger.warning(f"Failed to generate Gemini embedding: {e}. Falling back...")

    # If OpenAI is configured
    if openai_key and OpenAI is not None:
        try:
            client = OpenAI(api_key=openai_key)
            response = client.embeddings.create(
                input=[text],
                model="text-embedding-3-small"
            )
            return response.data[0].embedding
        except Exception as e:
            logger.warning(f"Failed to generate OpenAI embedding: {e}. Falling back...")

    # Local fallback
    model = get_local_embedding_model()
    if model is not None:
        vector = model.encode(text)
        return vector.tolist()
    
    # Absolute fallback (mock 384-dimensional vector)
    logger.error("No embedding models available. Generating zero-vector.")
    return [0.0] * 384

def process_pdf_and_store(file_path: str, filename: str, category: str, db: Session) -> Manual:
    """Reads a PDF manual, splits it into overlapping chunks, computes embeddings, and stores in SQLite."""
    # Create the Manual record
    manual = Manual(filename=filename, file_path=file_path, category=category)
    db.add(manual)
    db.flush()  # gets the ID

    reader = PdfReader(file_path)
    chunks_created = 0

    for page_idx, page in enumerate(reader.pages):
        page_num = page_idx + 1
        text = page.extract_text() or ""
        
        # Simple sliding window chunker
        words = text.split()
        chunk_size = 150  # words
        overlap = 30     # words
        
        if not words:
            continue
            
        for i in range(0, len(words), chunk_size - overlap):
            chunk_words = words[i:i + chunk_size]
            chunk_text = " ".join(chunk_words).strip()
            
            if len(chunk_text) < 40:  # skip tiny useless fragments
                continue
                
            # Prepend category and file name for contextual retrieval
            contextual_text = f"Manual: {filename} | Category: {category} | Page: {page_num}\n{chunk_text}"
            embedding = generate_embedding(contextual_text, db)
            
            chunk_record = ManualChunk(
                manual_id=manual.id,
                page_number=page_num,
                chunk_text=chunk_text,
                embedding_json=json.dumps(embedding)
            )
            db.add(chunk_record)
            chunks_created += 1
            
            # Flush every 20 chunks to avoid massive memory accumulation
            if chunks_created % 20 == 0:
                db.flush()

    db.commit()
    logger.info(f"Processed manual '{filename}': created {chunks_created} chunks.")
    return manual

def similarity_search(query: str, category: Optional[str], db: Session, top_k: int = 4) -> List[Dict[str, Any]]:
    """Retrieves top_k chunks based on cosine similarity."""
    query_vector = generate_embedding(query, db)
    query_vector = np.array(query_vector)
    query_norm = np.linalg.norm(query_vector)

    if query_norm == 0:
        return []

    # Get chunks filtered by category if applicable
    query_builder = db.query(ManualChunk, Manual.filename, Manual.category).join(Manual, ManualChunk.manual_id == Manual.id)
    if category and category.lower() != "all" and category.strip() != "":
        query_builder = query_builder.filter(Manual.category == category)
        
    all_chunks = query_builder.all()
    if not all_chunks:
        return []

    results = []
    for chunk, filename, cat in all_chunks:
        try:
            chunk_vector = np.array(json.loads(chunk.embedding_json))
            chunk_norm = np.linalg.norm(chunk_vector)
            
            if chunk_norm == 0 or len(chunk_vector) != len(query_vector):
                # Dimension mismatch or zero vector
                continue
                
            similarity = np.dot(query_vector, chunk_vector) / (query_norm * chunk_norm)
            
            results.append({
                "chunk": chunk,
                "filename": filename,
                "category": cat,
                "similarity": float(similarity)
            })
        except Exception as e:
            logger.error(f"Error parsing chunk vector: {e}")
            continue

    # Sort by similarity descending
    results.sort(key=lambda x: x["similarity"], reverse=True)
    return results[:top_k]

def generate_ai_answer(query: str, context_chunks: List[Dict[str, Any]], db: Session) -> Dict[str, Any]:
    """Generates an answer using either Gemini, OpenAI, or a highly detailed offline simulated repair specialist."""
    gemini_key = get_api_key(db, "GEMINI_API_KEY")
    openai_key = get_api_key(db, "OPENAI_API_KEY")

    # Format the context
    context_text = ""
    citations = []
    for idx, item in enumerate(context_chunks):
        chunk = item["chunk"]
        filename = item["filename"]
        sim = item["similarity"]
        
        context_text += f"\n[Source {idx+1}] File: {filename} | Page: {chunk.page_number} | Similarity: {sim:.2f}\nContent: {chunk.chunk_text}\n"
        citations.append({
            "filename": filename,
            "page_number": chunk.page_number,
            "text_preview": chunk.chunk_text[:120] + "..."
        })

    # Prepare system & user prompt
    system_prompt = (
        "You are an expert automotive technician and diagnostic specialist. Your job is to answer questions "
        "based strictly on the service manuals provided in the context. If the answer cannot be found in the context, "
        "use your general automotive knowledge, but clearly state that it is based on general experience rather "
        "than the manual, and warn the technician. Provide clear, step-by-step troubleshooting procedures, safety "
        "precautions, required tools, and estimated repair times where appropriate. Format answers nicely in Markdown."
    )
    
    user_prompt = f"Context manuals:\n{context_text}\n\nUser Question: {query}"

    # Calculate confidence score based on similarity average
    if context_chunks:
        confidence = float(np.mean([item["similarity"] for item in context_chunks]))
        # Scale confidence reasonably
        confidence = min(max((confidence - 0.1) * 1.5, 0.4), 0.98)
    else:
        confidence = 0.35  # low base confidence for general knowledge

    # 1. Try Gemini
    if gemini_key and genai is not None:
        try:
            genai.configure(api_key=gemini_key)
            model = genai.GenerativeModel('gemini-1.5-flash', system_instruction=system_prompt)
            response = model.generate_content(user_prompt)
            return {
                "answer": response.text,
                "citations": citations,
                "confidence_score": confidence
            }
        except Exception as e:
            logger.error(f"Gemini generation error: {e}. Trying OpenAI...")

    # 2. Try OpenAI
    if openai_key and OpenAI is not None:
        try:
            client = OpenAI(api_key=openai_key)
            completion = client.chat.completions.create(
                model="gpt-4-turbo",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ]
            )
            return {
                "answer": completion.choices[0].message.content,
                "citations": citations,
                "confidence_score": confidence
            }
        except Exception as e:
            logger.error(f"OpenAI generation error: {e}.")

    # 3. Offline simulated fallback (extremely comprehensive rules engine)
    logger.info("Falling back to local rule-based AI simulation.")
    
    # Analyze query to create a customized diagnostic response
    query_lower = query.lower()
    fallback_response = ""
    
    if "p0300" in query_lower or "misfire" in query_lower:
        fallback_response = (
            "### Diagnostic Report: Engine Misfire (P0300/P030X)\n\n"
            "Based on the analysis, the vehicle is suffering from an engine misfire. Here is the diagnostic plan:\n\n"
            "#### Possible Causes:\n"
            "1. **Ignition System**: Worn spark plugs, faulty ignition coils, or damaged spark plug wires.\n"
            "2. **Fuel System**: Clogged fuel injectors, low fuel pressure, or bad fuel pump.\n"
            "3. **Air Intake**: Vacuum leaks, faulty Mass Air Flow (MAF) sensor, or dirty throttle body.\n"
            "4. **Mechanical/Compression**: Low cylinder compression or vacuum leak at intake manifold.\n\n"
            "#### Step-by-Step Troubleshooting:\n"
            "1. **Retrieve OBD Codes**: Connect scan tool and check if misfire is single-cylinder (e.g., P0301 = Cyl 1) or random (P0300).\n"
            "2. **Check Coil & Spark Plug**: Swap the ignition coil of the misfiring cylinder to another cylinder (e.g., Cyl 1 to Cyl 2). Clear codes and run engine. If the code changes to P0302, replace the ignition coil.\n"
            "3. **Inspect Spark Plugs**: Remove the spark plug and inspect the electrode condition and gap. Replace if fouled or worn.\n"
            "4. **Smoke Test**: Check for intake vacuum leaks if random codes (P0300) are present.\n\n"
            "#### Required Tools:\n"
            "- OBD2 Scanner / Diagnostic Tablet\n"
            "- Spark Plug Socket & Extension\n"
            "- Gap Tool & Dial Indicator\n"
            "- Multimeter (to check coil resistance)\n\n"
            "#### Estimated Repair Time:\n"
            "- Diagnostics: **0.5 - 1.0 hour**\n"
            "- Spark Plug/Coil Replacement: **0.5 - 1.5 hours**\n\n"
            "#### Safety Warning:\n"
            "> [!WARNING]\n"
            "> Do not remove spark plugs while the engine is hot. Aluminum threads in the cylinder head can strip easily. Wear protective gloves and eye protection."
        )
    elif "brakes" in query_lower or "brake pads" in query_lower:
        fallback_response = (
            "### Service Guide: Brake Pad Replacement\n\n"
            "Here is the standard procedure for servicing disc brakes:\n\n"
            "#### Step-by-Step Procedure:\n"
            "1. **Raise Vehicle**: Secure rear wheels, loosen lug nuts slightly, raise vehicle with floor jack, and secure on heavy-duty jack stands.\n"
            "2. **Remove Caliper**: Undo the lower caliper guide pin bolt, rotate the caliper assembly up, and slide it off the bracket. **Do not let the caliper hang by the rubber brake hose** (use a bungee cord or wire hanger to secure it to the suspension).\n"
            "3. **Remove Old Pads**: Slip out the old pads and caliper sliding clips. Clean the bracket surfaces with a wire brush and brake cleaner.\n"
            "4. **Compress Piston**: Use a caliper piston compressor tool (C-clamp) to press the piston back into its bore. Watch the master cylinder brake fluid level to ensure it doesn't overflow.\n"
            "5. **Install New Pads**: Apply thin layer of high-temperature brake grease to the backs of the pads (avoid friction material) and slide them into new retainer clips.\n"
            "6. **Reassemble**: Slide the caliper back on, grease guide pins, and torque guide pin bolts to 25-35 ft-lbs.\n"
            "7. **Pump Brakes**: Before driving, pump the brake pedal 5-6 times to seat the pads against the rotor.\n\n"
            "#### Required Tools & Torque Specs:\n"
            "- Floor Jack and Jack Stands\n"
            "- Caliper Piston Compressor Tool\n"
            "- 14mm & 17mm Wrenches\n"
            "- Brake Lubricant (Silicone/Ceramic)\n"
            "- Guide Pin Torque: **28 ft-lbs (38 Nm)**\n\n"
            "#### Safety Warning:\n"
            "> [!CAUTION]\n"
            "> Never use compressed air to blow brake dust off assemblies. Modern or older brake components may contain asbestos or other harmful fibers. Always use aerosol brake cleaner."
        )
    elif "oil change" in query_lower or "lubrication" in query_lower:
        fallback_response = (
            "### Maintenance Guide: Engine Oil and Filter Service\n\n"
            "Standard maintenance procedure for vehicle engine oil service:\n\n"
            "#### Required Tools:\n"
            "- Oil filter wrench\n"
            "- Drain pan\n"
            "- Socket set (usually 14mm or 15mm for drain plug)\n"
            "- Funnel\n\n"
            "#### Steps:\n"
            "1. **Warm Engine**: Run engine for 5 minutes to warm up oil (flows easier).\n"
            "2. **Drain Oil**: Remove oil filler cap, locate drain plug under oil pan, place drain pan, and unscrew plug. Allow to drain fully.\n"
            "3. **Replace Filter**: Unscrew oil filter. Clean filter mating surface on engine block. Apply clean oil to rubber gasket of new filter. Hand-tighten new filter until gasket contacts base, then turn 3/4 turn further.\n"
            "4. **Refill**: Reinstall drain plug with a new crush washer (torque to 25 ft-lbs). Refill engine with recommended oil grade and capacity (check manual).\n"
            "5. **Verify**: Start engine, let run for 2 minutes, check for leaks under oil filter/plug. Turn off engine, check dipstick, top off if necessary."
        )
    else:
        # Generic RAG context reflection
        if context_chunks:
            fallback_response = f"### Service Manual Analysis Results\n\nBased on your query, here is what was found in the manuals:\n\n"
            for idx, item in enumerate(context_chunks):
                fallback_response += f"#### Excerpt from {item['filename']} (Page {item['chunk'].page_number}):\n{item['chunk'].chunk_text}\n\n"
            fallback_response += "\n*Note: To receive full AI-synthesized responses, please configure your Gemini or OpenAI API Key in the Settings panel.*"
        else:
            fallback_response = (
                "### Vehicle AI Assistant (Offline Mode)\n\n"
                "I am running in offline simulation mode and did not find relevant context in the uploaded manuals.\n\n"
                "To get dynamic answers for your vehicle question:\n"
                "1. **Upload a Manual**: Go to the **Manuals** section and upload the vehicle's PDF repair manual.\n"
                "2. **Configure API Keys**: Go to **Settings** and insert a Google Gemini or OpenAI API key.\n\n"
                "Common diagnostic topics you can ask about in offline mode:\n"
                "- *'Engine misfire P0300'* (diagnostics flow)\n"
                "- *'Brake pad replacement'* (step-by-step brake service)\n"
                "- *'Oil change'* (general maintenance instructions)"
            )

    return {
        "answer": fallback_response,
        "citations": citations,
        "confidence_score": confidence
    }
