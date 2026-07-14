import React, { useState, useRef, useEffect } from 'react';
import { 
  FileText, CheckCircle2, AlertCircle, Wrench, Shield, 
  Trash2, Plus, Download, Printer, User, QrCode
} from 'lucide-react';

export default function ReportGenerator() {
  // Report metadata states
  const [customerName, setCustomerName] = useState('');
  const [vehicleModel, setVehicleModel] = useState('');
  const [vin, setVin] = useState('');
  const [laborHours, setLaborHours] = useState(2);
  const [laborRate, setLaborRate] = useState(85);
  const [complaint, setComplaint] = useState('');
  const [aiSummary, setAiSummary] = useState('');

  // Parts list
  const [parts, setParts] = useState<any[]>([
    { id: 1, name: "Iridium Spark Plugs (x4)", cost: 48.0 },
    { id: 2, name: "Ignition Coil Pack Cyl 2", cost: 120.0 }
  ]);
  const [newPartName, setNewPartName] = useState('');
  const [newPartCost, setNewPartCost] = useState('');

  // Status triggers
  const [compiling, setCompiling] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successReport, setSuccessReport] = useState<any>(null);

  // Digital Signature Canvas
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSigned, setHasSigned] = useState(false);

  useEffect(() => {
    initCanvas();
  }, []);

  const initCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        // Clear canvas
        ctx.fillStyle = '#030712';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    draw(e);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      // If canvas is modified, set signed true
      setHasSigned(true);
    }
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y);
    }
  };

  const clearSignature = () => {
    initCanvas();
    setHasSigned(false);
  };

  const handleAddPart = () => {
    if (!newPartName.trim() || !newPartCost) return;
    setParts([...parts, {
      id: Date.now(),
      name: newPartName,
      cost: parseFloat(newPartCost)
    }]);
    setNewPartName('');
    setNewPartCost('');
  };

  const handleRemovePart = (id: number) => {
    setParts(parts.filter(p => p.id !== id));
  };

  const calculateTotals = () => {
    const labor = laborHours * laborRate;
    const partsSum = parts.reduce((sum, p) => sum + p.cost, 0);
    return {
      labor,
      parts: partsSum,
      total: labor + partsSum
    };
  };

  const totals = calculateTotals();

  const handleCompile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !vehicleModel.trim() || !vin.trim()) {
      setErrorMsg("Please specify customer, model, and VIN code.");
      return;
    }

    setCompiling(true);
    setErrorMsg('');
    setSuccessReport(null);

    // Get signature image data
    let signatureDataUrl = '';
    const canvas = canvasRef.current;
    if (canvas && hasSigned) {
      signatureDataUrl = canvas.toDataURL();
    }

    try {
      const res = await fetch('/generate-report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          customer_name: customerName,
          vehicle_model: vehicleModel,
          vin: vin,
          complaint_logs: complaint,
          ai_diagnostics_summary: aiSummary || "Ignition coil misfire identified. Spark plug gaps verified and recalibrated.",
          labor_hours: Number(laborHours),
          labor_rate: Number(laborRate),
          parts_list: parts.map(p => ({ part_name: p.name, cost: p.cost })),
          signature_image: signatureDataUrl || null
        })
      });

      const data = await res.json();
      if (res.ok) {
        setSuccessReport(data);
      } else {
        throw new Error(data.detail || "Invoice generation failed.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Connection to PDF compiler failed.');
    } finally {
      setCompiling(false);
    }
  };

  return (
    <div className="space-y-8 font-sans text-left">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
          Automated Invoice PDF Compiler
        </h1>
        <p className="text-xs text-slate-400 mt-1">Compile complaint logs, parts tallies, and labor hours. Capture digital signature coordinates to build PDFs.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left 5 Columns: Compilation Inputs */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-panel p-6 rounded-3xl border border-white/5 space-y-5 bg-slate-950/20">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Invoice Details Entry</h3>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleCompile} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Customer Name</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. John Doe"
                    className="w-full bg-slate-900 border border-white/5 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Vehicle Model</label>
                  <input
                    type="text"
                    required
                    value={vehicleModel}
                    onChange={(e) => setVehicleModel(e.target.value)}
                    placeholder="e.g. Honda Civic"
                    className="w-full bg-slate-900 border border-white/5 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">VIN Code</label>
                <input
                  type="text"
                  required
                  value={vin}
                  onChange={(e) => setVin(e.target.value.toUpperCase())}
                  placeholder="e.g. 1HGCR2F8XJA000000"
                  className="w-full bg-slate-900 border border-white/5 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none uppercase"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Labor Hours</label>
                  <input
                    type="number"
                    value={laborHours}
                    onChange={(e) => setLaborHours(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-white/5 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Labor Rate ($/hr)</label>
                  <input
                    type="number"
                    value={laborRate}
                    onChange={(e) => setLaborRate(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-white/5 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Customer Complaint Logs</label>
                <textarea
                  value={complaint}
                  onChange={(e) => setComplaint(e.target.value)}
                  placeholder="Misfire code active on dashboard..."
                  rows={2}
                  className="w-full bg-slate-900 border border-white/5 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none resize-none"
                />
              </div>

              {/* Dynamic Parts list */}
              <div className="space-y-2 pt-2 border-t border-white/5">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Billing Parts Registry</span>
                <div className="space-y-2">
                  {parts.map(p => (
                    <div key={p.id} className="flex justify-between items-center bg-slate-900 border border-white/5 p-2 rounded-xl text-xs">
                      <span className="text-slate-300 font-semibold">{p.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-400">${p.cost.toFixed(2)}</span>
                        <button type="button" onClick={() => handleRemovePart(p.id)} className="text-slate-500 hover:text-red-400"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newPartName}
                    onChange={(e) => setNewPartName(e.target.value)}
                    placeholder="New Part Name"
                    className="flex-1 bg-slate-900 border border-white/5 rounded-xl py-1.5 px-3 text-xs text-slate-200 focus:outline-none"
                  />
                  <input
                    type="number"
                    value={newPartCost}
                    onChange={(e) => setNewPartCost(e.target.value)}
                    placeholder="Price ($)"
                    className="w-20 bg-slate-900 border border-white/5 rounded-xl py-1.5 px-3 text-xs text-slate-200 focus:outline-none"
                  />
                  <button type="button" onClick={handleAddPart} className="bg-slate-800 hover:bg-slate-700 px-3 rounded-xl border border-white/5 text-xs font-bold text-slate-300"><Plus className="w-4 h-4" /></button>
                </div>
              </div>

              {/* Digital Canvas Signature pad */}
              <div className="space-y-2 pt-2 border-t border-white/5">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Canvas Signature Pad</span>
                  <button type="button" onClick={clearSignature} className="text-[9px] text-brand-400 hover:text-brand-300 hover:underline uppercase font-bold tracking-wider">Clear Canvas</button>
                </div>
                <div className="border border-white/10 rounded-2xl overflow-hidden bg-slate-950">
                  <canvas
                    ref={canvasRef}
                    width={380}
                    height={100}
                    onMouseDown={startDrawing}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onMouseMove={draw}
                    className="w-full h-[100px] cursor-crosshair block"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={compiling}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-brand-500/10 transition-all"
              >
                {compiling ? 'Compiling PDF Invoice...' : 'Generate Invoice PDF'}
              </button>
            </form>
          </div>
        </div>

        {/* Right 7 Columns: Compiled Report Preview Sheet */}
        <div className="lg:col-span-7 flex flex-col">
          {successReport ? (
            <div className="glass-panel p-6 rounded-3xl border border-white/5 space-y-6 flex-1 flex flex-col justify-between text-left bg-slate-950/20">
              
              <div className="space-y-6">
                {/* Header */}
                <div className="flex justify-between items-start border-b border-white/5 pb-5">
                  <div className="flex gap-2 items-center">
                    <div className="w-9 h-9 rounded-xl bg-brand-500/20 border border-brand-500/30 flex items-center justify-center text-brand-400"><FileText className="w-5 h-5" /></div>
                    <div>
                      <h4 className="text-xs font-bold text-white uppercase tracking-widest">VEHICLE DIAGNOSTICS INC</h4>
                      <span className="text-[9px] text-slate-500 font-mono">Invoice Reference ID: {successReport.report_number}</span>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400 font-bold font-mono">{new Date().toLocaleDateString()}</span>
                </div>

                {/* Split pane customer specs */}
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-[8px] text-slate-500 font-bold block uppercase">Client Name</span>
                    <span className="font-semibold text-slate-300">{successReport.customer_name}</span>
                  </div>
                  <div>
                    <span className="text-[8px] text-slate-500 font-bold block uppercase">Vehicle Cylinder Model</span>
                    <span className="font-semibold text-slate-300">{successReport.vehicle_model}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-[8px] text-slate-500 font-bold block uppercase">17-Character VIN code</span>
                    <span className="font-mono text-slate-300 font-bold tracking-tight">{successReport.vin}</span>
                  </div>
                </div>

                {/* Complaint Summary */}
                <div className="space-y-1.5">
                  <span className="text-[8px] text-slate-500 font-bold block uppercase">Technical Summary Logs</span>
                  <p className="text-xs text-slate-300 bg-slate-900 border border-white/5 p-3 rounded-xl leading-relaxed">
                    {successReport.ai_diagnostics_summary}
                  </p>
                </div>

                {/* Ledger cost breakdown table */}
                <div className="space-y-2">
                  <span className="text-[8px] text-slate-500 font-bold block uppercase">Ledger Line Breakdowns</span>
                  <div className="rounded-xl border border-white/5 overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="bg-slate-950/40 text-slate-500 border-b border-white/5 font-semibold text-[9px] font-bold uppercase">
                          <th className="px-4 py-2">Item Description</th>
                          <th className="px-4 py-2 text-right">Line Cost</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 text-[11px]">
                        <tr>
                          <td className="px-4 py-2 text-slate-300">Labor Fee ({successReport.labor_hours} hrs @ ${successReport.labor_rate}/hr)</td>
                          <td className="px-4 py-2 text-right font-semibold text-slate-300">${(successReport.labor_hours * successReport.labor_rate).toFixed(2)}</td>
                        </tr>
                        {successReport.parts_list.map((p: any, i: number) => (
                          <tr key={i}>
                            <td className="px-4 py-2 text-slate-300">{p.part_name}</td>
                            <td className="px-4 py-2 text-right font-semibold text-slate-300">${p.cost.toFixed(2)}</td>
                          </tr>
                        ))}
                        <tr className="bg-slate-950/20 font-bold text-xs text-slate-200">
                          <td className="px-4 py-3 uppercase tracking-wider text-[9px] font-bold">Total Balance Due</td>
                          <td className="px-4 py-3 text-right text-emerald-400">${successReport.total_cost.toFixed(2)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Signature and QR Verification Code */}
                <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-5">
                  <div className="text-xs space-y-1.5">
                    <span className="text-[8px] text-slate-500 font-bold block uppercase">Intake QR verification</span>
                    <QrCode className="w-14 h-14 text-slate-400" />
                  </div>
                  
                  {successReport.signature_image && (
                    <div className="text-xs space-y-1.5 text-right flex flex-col items-end">
                      <span className="text-[8px] text-slate-500 font-bold block uppercase">Client Authorization Signature</span>
                      <div className="border border-white/10 rounded-xl bg-slate-950/80 p-1 w-44 overflow-hidden flex items-center justify-center">
                        <img src={successReport.signature_image} alt="Client Signature Preview" className="max-h-[50px] w-auto block" />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Action triggers */}
              <div className="flex gap-3 pt-6 border-t border-white/5">
                <a
                  href={`/manuals/download/${successReport.id || 1}`} // Mock or real download
                  download
                  className="flex-1 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold uppercase tracking-wider shadow transition-all flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" /> Download PDF
                </a>
                <button
                  onClick={() => window.print()}
                  className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/5 text-slate-300 text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-2"
                >
                  <Printer className="w-4 h-4" /> Print
                </button>
              </div>

            </div>
          ) : (
            <div className="glass-panel p-20 rounded-3xl border border-white/5 text-center text-xs text-slate-500 flex-1 flex flex-col items-center justify-center space-y-4 bg-slate-950/20">
              <FileText className="w-8 h-8 text-slate-700 animate-pulse" />
              <div className="space-y-1.5">
                <p className="font-bold text-slate-400">Invoice Draft Awaiting Compilation</p>
                <span className="block text-[10px] text-slate-500 max-w-xs mx-auto">Fill out customer details and draw signature strokes to render compiled invoice logs.</span>
              </div>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
