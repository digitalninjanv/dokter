
import { createClient } from "@/lib/supabase/server";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { ApprovalActions } from "./approval-actions"; // Client component for buttons

export default async function ApprovalPage() {
  const supabase = await createClient();

  const { data: requests, error } = await supabase
    .from('leave_requests')
    .select(`
        *,
        profiles:user_id (
            name,
            id_pjlp
        )
    `)
    .eq('status', 'Menunggu')
    .order('created_at', { ascending: true });

  if (error) {
      console.error("Error fetching requests:", error);
      return <div>Error loading requests.</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-headline font-bold">Persetujuan Cuti</h1>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama Pegawai</TableHead>
              <TableHead>Tanggal Pengajuan</TableHead>
              <TableHead>Durasi</TableHead>
              <TableHead>Jenis/Alasan</TableHead>
              <TableHead>Lampiran</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {requests && requests.length > 0 ? (
              requests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell className="font-medium">
                    {/* @ts-ignore - Supabase join typing can be tricky */}
                    {request.profiles?.name || 'Unknown'}
                    <div className="text-xs text-muted-foreground">
                        {/* @ts-ignore */}
                        {request.profiles?.id_pjlp}
                    </div>
                  </TableCell>
                  <TableCell>
                     {format(new Date(request.start_date), "d MMM", { locale: id })} - {format(new Date(request.end_date), "d MMM yyyy", { locale: id })}
                  </TableCell>
                  <TableCell>{request.duration} Hari</TableCell>
                  <TableCell className="max-w-[200px]">
                      <div className="font-medium">{request.title}</div>
                      <div className="text-xs text-muted-foreground truncate">{request.reason}</div>
                  </TableCell>
                  <TableCell>
                      {request.attachment_url ? (
                          <a href={request.attachment_url} target="_blank" rel="noopener noreferrer" className="text-blue-500 underline text-sm">
                              Lihat
                          </a>
                      ) : (
                          <span className="text-muted-foreground text-xs">-</span>
                      )}
                  </TableCell>
                  <TableCell className="text-right">
                    <ApprovalActions request={request} />
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  Tidak ada permintaan cuti yang menunggu.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
