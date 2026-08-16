"use client";

import { useState, useEffect } from "react";
import { QrCode, Sparkles, Copy, Check, Download, ExternalLink, ShieldCheck, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

interface TableItem {
  id: string;
  tableNum: string;
  qrToken: string;
  isActive: boolean;
}

export default function TablesQrManager() {
  const [tables, setTables] = useState<TableItem[]>([]);
  const [selectedTableId, setSelectedTableId] = useState("table-1");
  const [customTableId, setCustomTableId] = useState("table-1");
  const [loading, setLoading] = useState(false);
  const [qrData, setQrData] = useState<{ tableUrl: string; qrCodeDataUri: string; tableNum?: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch tables on mount
  useEffect(() => {
    const fetchTables = async () => {
      try {
        const res = await fetch("/api/tables");
        const json = await res.json();
        if (json.data && json.data.length > 0) {
          setTables(json.data);
          setSelectedTableId(json.data[0].id);
          setCustomTableId(json.data[0].id);
        }
      } catch (err) {
        console.error("Failed to load tables");
      }
    };
    fetchTables();
  }, []);

  const handleGenerate = async (tableIdToGen?: string) => {
    const targetId = (tableIdToGen || customTableId).trim();
    if (!targetId) return;

    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/tables/${targetId}/qr`, {
        method: "POST"
      });
      const payload = await res.json();

      if (!res.ok || payload.error) {
        setError(payload.error || "Failed to generate QR Code");
      } else {
        setQrData(payload.data);
      }
    } catch (err: any) {
      setError("Failed to generate QR Code. Please check table ID.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyUrl = () => {
    if (!qrData) return;
    navigator.clipboard.writeText(qrData.tableUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleDownloadQr = () => {
    if (!qrData) return;
    const a = document.createElement("a");
    a.href = qrData.qrCodeDataUri;
    a.download = `TableQR-${selectedTableId}-QR.png`;
    a.click();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="bento-card p-6 shadow-[4px_4px_0px_#000] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#FF4F00] text-white flex items-center justify-center border-2 border-black shadow-[2px_2px_0px_#000]">
            <QrCode className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold text-[#FFD700] uppercase tracking-wider">
                HMAC-SHA256 Cryptography
              </span>
              <span className="px-1.5 py-0.2 rounded bg-[#00E599]/20 text-[#00E599] text-[9px] font-mono font-extrabold border border-[#00E599]/30">
                PRO ENGINE
              </span>
            </div>
            <h1 className="text-xl font-extrabold font-display uppercase tracking-tight text-[#F5F6FA]">
              QR Code Security & Table Tokens
            </h1>
          </div>
        </div>

        <button
          type="button"
          onClick={() => handleGenerate(selectedTableId)}
          disabled={loading}
          className="btn-3d-ember px-4 h-11 rounded-xl text-xs font-mono font-bold uppercase inline-flex items-center justify-center gap-2"
        >
          {loading ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          <span>Generate Signed QR</span>
        </button>
      </div>

      {/* Grid of Tables & Quick Selector */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {tables.length > 0 ? (
          tables.map((t) => (
            <div
              key={t.id}
              onClick={() => {
                setSelectedTableId(t.id);
                setCustomTableId(t.id);
                handleGenerate(t.id);
              }}
              className={cn(
                "bento-card p-4 border-2 cursor-pointer transition-all flex flex-col justify-between space-y-3",
                selectedTableId === t.id
                  ? "border-[#FF4F00] bg-[#FF4F00]/5 shadow-[4px_4px_0px_#000]"
                  : "border-[#262B38] hover:border-[#3A4154] shadow-[2px_2px_0px_#000]"
              )}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-extrabold text-[#FFD700] uppercase">
                  Table #{t.tableNum}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-[#00E599]/10 text-[#00E599] text-[9px] font-mono font-bold border border-[#00E599]/30">
                  ACTIVE
                </span>
              </div>

              <div>
                <span className="text-[10px] font-mono text-[#8E96A8] block">Database UUID:</span>
                <code className="text-xs font-mono font-bold text-white bg-[#0A0B0E] px-2 py-1 rounded border border-[#262B38] block mt-0.5 truncate">
                  {t.id}
                </code>
              </div>

              <button
                type="button"
                className={cn(
                  "w-full h-8 rounded-lg text-xs font-mono font-bold uppercase flex items-center justify-center gap-1.5",
                  selectedTableId === t.id ? "btn-3d-ember" : "btn-3d-surface"
                )}
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>Select & Generate</span>
              </button>
            </div>
          ))
        ) : (
          <div className="col-span-3 text-center py-6 text-xs font-mono text-[#8E96A8] bento-card p-4">
            Loading table records from database...
          </div>
        )}
      </div>

      {/* Manual Table UUID Input Section */}
      <div className="bento-card p-6 shadow-[4px_4px_0px_#000] border-2 border-[#262B38] space-y-4">
        <div className="space-y-1">
          <label className="block text-xs font-mono font-bold uppercase text-[#FFD700]">
            Enter Table ID (UUID from DB)
          </label>
          <p className="text-xs font-mono text-[#8E96A8]">
            Paste any Table UUID from the cards above to generate a 3-hour timestamped HMAC signature token.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={customTableId}
            onChange={(e) => setCustomTableId(e.target.value)}
            placeholder="e.g. table-1, table-2, table-3"
            className="flex-1 h-11 px-4 bg-[#0A0B0E] border-2 border-[#262B38] rounded-xl text-xs font-mono text-white focus:outline-none focus:border-[#FF4F00]"
          />
          <button
            type="button"
            disabled={loading || !customTableId.trim()}
            onClick={() => handleGenerate(customTableId)}
            className="btn-3d-ember px-6 h-11 rounded-xl text-xs font-extrabold uppercase shrink-0"
          >
            {loading ? "Generating..." : "Generate Signed QR"}
          </button>
        </div>

        {error && (
          <p className="p-3 rounded-lg bg-[#FF3B30]/10 border border-[#FF3B30]/30 text-[#FF8080] text-xs font-mono">
            {error}
          </p>
        )}
      </div>

      {/* Generated QR Code Preview Card */}
      {qrData && (
        <div className="bento-card p-6 border-2 border-[#00E599] shadow-[6px_6px_0px_#000] flex flex-col md:flex-row items-center gap-6 animate-in fade-in duration-200">
          {/* QR Canvas Container */}
          <div className="bg-white p-3 rounded-2xl border-4 border-black shadow-[4px_4px_0px_#000] shrink-0">
            <img
              src={qrData.qrCodeDataUri}
              alt="Table QR Code"
              className="w-48 h-48 rounded-lg"
            />
          </div>

          {/* Details & Actions */}
          <div className="flex-1 space-y-4 text-left">
            <div>
              <span className="text-[10px] font-mono font-bold text-[#00E599] uppercase tracking-widest flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#00E599]" />
                <span>HMAC Signature Verified & Active</span>
              </span>
              <h3 className="text-xl font-mono font-extrabold text-white mt-0.5">
                Table #{qrData.tableNum || selectedTableId}
              </h3>
            </div>

            <div className="space-y-1">
              <span className="text-[11px] font-mono text-[#8E96A8] uppercase block">
                Signed Scan URL:
              </span>
              <div className="p-2.5 rounded-xl bg-[#0A0B0E] border border-[#262B38] font-mono text-xs text-[#FF4F00] break-all select-all">
                {qrData.tableUrl}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleDownloadQr}
                className="btn-3d-gold px-4 h-10 rounded-xl text-xs font-bold uppercase inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download High-Res PNG</span>
              </button>

              <button
                type="button"
                onClick={handleCopyUrl}
                className="btn-3d-surface px-4 h-10 rounded-xl text-xs font-mono font-bold uppercase inline-flex items-center gap-1.5"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#00E599]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied URL!" : "Copy Signed URL"}</span>
              </button>

              <a
                href={qrData.tableUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-3d-surface px-4 h-10 rounded-xl text-xs font-mono font-bold uppercase inline-flex items-center gap-1.5 text-[#8E96A8] hover:text-white"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Test Customer Scan</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
