
'use client'

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { approveLeaveRequest, rejectLeaveRequest, getAiSummary } from "../actions";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Check, X, Sparkles } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export function ApprovalActions({ request }: { request: any }) {
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const [aiSummary, setAiSummary] = useState<string | null>(null);

    const handleAiSummary = async () => {
        setIsLoading(true);
        const result = await getAiSummary(request.reason || "Tidak ada alasan");
        setIsLoading(false);
        if (result.success && result.summary) {
             setAiSummary(result.summary);
             toast({ title: "Analisis AI", description: result.summary });
        } else {
             toast({ title: "AI Gagal", description: "Tidak dapat menganalisis saat ini.", variant: "destructive" });
        }
    };

    const handleApprove = async () => {
        if (!confirm("Apakah Anda yakin ingin menyetujui permohonan ini?")) return;

        setIsLoading(true);
        // Assuming current year for leave balance deduction
        const year = new Date(request.start_date).getFullYear();

        const result = await approveLeaveRequest(request.id, request.user_id, year, request.duration);

        if (result.success) {
            toast({ title: "Berhasil", description: result.message });
        } else {
            toast({ title: "Gagal", description: result.message, variant: "destructive" });
        }
        setIsLoading(false);
    };

    const handleReject = async () => {
        if (!confirm("Apakah Anda yakin ingin menolak permohonan ini?")) return;

        setIsLoading(true);
        const result = await rejectLeaveRequest(request.id);

        if (result.success) {
             toast({ title: "Berhasil", description: result.message });
        } else {
             toast({ title: "Gagal", description: result.message, variant: "destructive" });
        }
        setIsLoading(false);
    };

    return (
        <div className="flex justify-end gap-2">
            <Button size="sm" variant="outline" className="h-8 w-8 p-0" onClick={handleReject} disabled={isLoading}>
                <span className="sr-only">Tolak</span>
                <X className="h-4 w-4 text-destructive" />
            </Button>
            <Button size="sm" className="h-8 w-8 p-0 bg-green-600 hover:bg-green-700" onClick={handleApprove} disabled={isLoading}>
                <span className="sr-only">Setujui</span>
                <Check className="h-4 w-4 text-white" />
            </Button>

             <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button size="sm" variant="secondary" className="h-8 w-8 p-0 ml-2" onClick={handleAiSummary} disabled={isLoading}>
                             <Sparkles className="h-4 w-4 text-purple-600" />
                             <span className="sr-only">Analisis AI</span>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>{aiSummary ? aiSummary : "Analisis Alasan dengan AI"}</p>
                    </TooltipContent>
                </Tooltip>
             </TooltipProvider>
        </div>
    )
}
