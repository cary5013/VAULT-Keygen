import { useCallback, useState } from "react";
import { Copy, RefreshCw, Shuffle } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { copyToClipboard } from "@/lib/clipboard";
import {
  generateRandomName, generateRandomDate, generateRandomColor, generateMacAddress,
  generateIPv4, generateIPv6, generateRandomJson, generateLoremIpsum, generateRandomNumber
} from "@/lib/crypto/random";

// Componente definido FORA da pagina: evita ser recriado a cada render
// (o que antes forçava o React a desmontar/remontar tudo e "parecia" nao responder a cliques).
function Row({ title, value, onRegen }: { title: string; value: string; onRegen: () => void }) {
  return (
    <Card className="p-5">
      <CardHeader title={title} />
      <div className="px-5 pb-5 flex items-center gap-2">
        <div className="flex-1 h-10 rounded-2xl bg-black/40 border border-white/10 flex items-center px-3 overflow-hidden">
          <span className="font-mono text-[13px] text-vault-bright truncate">{value}</span>
        </div>
        <Button size="sm" onClick={() => copyToClipboard(value)}><Copy size={13} /></Button>
        <Button size="sm" variant="secondary" onClick={onRegen}><RefreshCw size={13} /></Button>
      </div>
    </Card>
  );
}

export function RandomGenerator() {
  const [name, setName] = useState(generateRandomName());
  const [date, setDate] = useState(generateRandomDate());
  const [color, setColor] = useState(generateRandomColor());
  const [mac, setMac] = useState(generateMacAddress());
  const [ipv4, setIpv4] = useState(generateIPv4());
  const [ipv6, setIpv6] = useState(generateIPv6());
  const [num, setNum] = useState(generateRandomNumber(1, 1000));
  const [lorem, setLorem] = useState(generateLoremIpsum());
  const [json, setJson] = useState(() => JSON.stringify(generateRandomJson(), null, 2));

  const regenerateAll = useCallback(() => {
    setName(generateRandomName());
    setDate(generateRandomDate());
    setColor(generateRandomColor());
    setMac(generateMacAddress());
    setIpv4(generateIPv4());
    setIpv6(generateIPv6());
    setNum(generateRandomNumber(1, 1000));
    setLorem(generateLoremIpsum());
    setJson(JSON.stringify(generateRandomJson(), null, 2));
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button variant="primary" onClick={regenerateAll}>
          <Shuffle size={14} /> Gerar tudo novamente
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Row title="Nome" value={name} onRegen={() => setName(generateRandomName())} />
        <Row title="Data" value={date} onRegen={() => setDate(generateRandomDate())} />
        <Row title="Número (1-1000)" value={String(num)} onRegen={() => setNum(generateRandomNumber(1, 1000))} />
        <Row title="Endereço MAC" value={mac} onRegen={() => setMac(generateMacAddress())} />
        <Row title="IPv4" value={ipv4} onRegen={() => setIpv4(generateIPv4())} />
        <Row title="IPv6" value={ipv6} onRegen={() => setIpv6(generateIPv6())} />

        <Card className="p-5">
          <CardHeader title="Cor" />
          <div className="px-5 pb-5 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl border border-white/10 shrink-0" style={{ background: color.hex }} />
            <div className="flex-1 h-10 rounded-2xl bg-black/40 border border-white/10 flex items-center px-3">
              <span className="font-mono text-[13px] text-vault-bright">{color.hex}</span>
            </div>
            <Button size="sm" onClick={() => copyToClipboard(color.hex)}><Copy size={13} /></Button>
            <Button size="sm" variant="secondary" onClick={() => setColor(generateRandomColor())}><RefreshCw size={13} /></Button>
          </div>
        </Card>

        <Card className="p-5">
          <CardHeader title="Lorem Ipsum" />
          <div className="px-5 pb-5 space-y-2">
            <div className="h-16 rounded-2xl bg-black/40 border border-white/10 p-3 overflow-y-auto">
              <span className="text-[12.5px] text-vault-subtle">{lorem}</span>
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => copyToClipboard(lorem)} className="flex-1"><Copy size={13} /> Copiar</Button>
              <Button size="sm" variant="secondary" onClick={() => setLorem(generateLoremIpsum())}><RefreshCw size={13} /></Button>
            </div>
          </div>
        </Card>

        <Card className="p-5 col-span-2">
          <CardHeader title="JSON de exemplo" />
          <div className="px-5 pb-5 space-y-2">
            <pre className="h-32 rounded-2xl bg-black/40 border border-white/10 p-3 overflow-y-auto text-[12px] font-mono text-vault-subtle">{json}</pre>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => copyToClipboard(json)} className="flex-1"><Copy size={13} /> Copiar</Button>
              <Button size="sm" variant="secondary" onClick={() => setJson(JSON.stringify(generateRandomJson(), null, 2))}><RefreshCw size={13} /></Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
