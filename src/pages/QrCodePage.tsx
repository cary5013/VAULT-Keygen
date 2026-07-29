import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export function QrCodePage() {
  const [text, setText] = useState("https://vault.local");
  const [pngUrl, setPngUrl] = useState("");
  const [svgMarkup, setSvgMarkup] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      if (!text) { setPngUrl(""); setSvgMarkup(""); return; }
      const png = await QRCode.toDataURL(text, {
        margin: 1, width: 320,
        color: { dark: "#FFFFFFFF", light: "#00000000" }
      });
      const svg = await QRCode.toString(text, { type: "svg", margin: 1, color: { dark: "#FFFFFF", light: "#00000000" } });
      if (active) { setPngUrl(png); setSvgMarkup(svg); }
    })();
    return () => { active = false; };
  }, [text]);

  const downloadPng = () => {
    const a = document.createElement("a");
    a.href = pngUrl; a.download = "vault-qrcode.png"; a.click();
  };

  const downloadSvg = () => {
    const blob = new Blob([svgMarkup], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "vault-qrcode.svg"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-2 gap-6">
      <Card className="p-6">
        <p className="text-[13px] text-vault-muted mb-2">Conteúdo do QR Code</p>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={6}
          className="w-full rounded-xl bg-black/40 border border-white/10 p-3 text-[13px] font-mono text-vault-text focus-ring resize-none"
          placeholder="URL, texto, chave, ou qualquer conteúdo…"
        />
      </Card>

      <Card className="p-6 flex flex-col items-center justify-center gap-4">
        <div className="h-64 w-64 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-center p-4">
          {pngUrl ? <img src={pngUrl} alt="QR Code" className="w-full h-full" /> : <span className="text-vault-muted text-sm">Sem conteúdo</span>}
        </div>
        <div className="flex gap-2 w-full">
          <Button className="flex-1" onClick={downloadPng} disabled={!pngUrl}><Download size={14} /> PNG</Button>
          <Button className="flex-1" variant="secondary" onClick={downloadSvg} disabled={!svgMarkup}><Download size={14} /> SVG</Button>
        </div>
      </Card>
    </div>
  );
}
