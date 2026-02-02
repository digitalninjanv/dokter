
import { WifiOff } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function OfflinePage() {
  return (
    <div className="flex h-screen w-full flex-col items-center justify-center bg-background p-4 text-center">
      <div className="rounded-full bg-muted p-6 mb-6">
        <WifiOff className="h-12 w-12 text-muted-foreground" />
      </div>
      <h1 className="text-3xl font-headline font-bold mb-2">Anda Sedang Offline</h1>
      <p className="text-muted-foreground max-w-md mb-8">
        Sepertinya Anda tidak terhubung ke internet. Beberapa fitur mungkin tidak tersedia, tetapi Anda masih bisa mengakses halaman yang telah dikunjungi sebelumnya.
      </p>
      <div className="flex gap-4">
        <Button asChild>
            <Link href="/dashboard">Coba Dashboard</Link>
        </Button>
        <Button variant="outline" onClick={() => window.location.reload()}>
            Muat Ulang
        </Button>
      </div>
    </div>
  );
}
