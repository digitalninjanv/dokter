
'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function approveLeaveRequest(id: number, userId: string, year: number, daysToDeduct: number) {
  const supabase = await createClient()

  // Verify admin role
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, message: 'Unauthorized' };

  // We should ideally check the role here too, but middleware handles the route protection.
  // Double check for safety.
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (profile?.role !== 'admin') {
      return { success: false, message: 'Forbidden' };
  }

  // 1. Update status to 'Disetujui'
  const { error: updateError } = await supabase
    .from('leave_requests')
    .update({ status: 'Disetujui' })
    .eq('id', id);

  if (updateError) {
    return { success: false, message: 'Gagal menyetujui permintaan.' };
  }

  // 2. Deduct leave balance using the RPC
  const { error: rpcError } = await supabase.rpc('update_leave_balance', {
      p_user_id: userId,
      p_year: year,
      p_days_to_add: daysToDeduct // Assuming we pass positive number for deduction?? Wait, logic check.
  });

  // Wait, let's check the RPC again.
  // update public.leave_balances set used_days = used_days + p_days_to_add
  // So if we approve a 3 day leave, used_days should INCREASE by 3.
  // So passing 3 is correct.

  if (rpcError) {
      console.error("RPC Error", rpcError);
      // Rollback status update if possible, or just log critical error.
      // In a real app we'd use a transaction, but Supabase JS doesn't expose easy transactions yet
      // without generic SQL function.
      // We'll try to revert the status manually.
       await supabase.from('leave_requests').update({ status: 'Menunggu' }).eq('id', id);
       return { success: false, message: 'Gagal memperbarui saldo cuti.' };
  }

  revalidatePath('/admin/approval');
  revalidatePath('/admin');
  return { success: true, message: 'Permintaan disetujui.' };
}

export async function rejectLeaveRequest(id: number) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, message: 'Unauthorized' };

   const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (profile?.role !== 'admin') {
      return { success: false, message: 'Forbidden' };
  }

  const { error } = await supabase
    .from('leave_requests')
    .update({ status: 'Ditolak' })
    .eq('id', id);

  if (error) {
    return { success: false, message: 'Gagal menolak permintaan.' };
  }

  revalidatePath('/admin/approval');
  revalidatePath('/admin');
  return { success: true, message: 'Permintaan ditolak.' };
}

export async function getAiSummary(reason: string) {
  try {
    // Dynamically import to avoid build issues if genkit setup is partial
    const { analyzeLeaveRequest } = await import('@/ai/genkit');
    const summary = await analyzeLeaveRequest(reason);
    return { success: true, summary };
  } catch (error) {
    console.error("AI Error:", error);
    return { success: false, message: "AI services unavailable" };
  }
}

export async function markAdminNotificationsAsRead(ids: number[]) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { success: false, message: 'Unauthorized' }

  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .in('id', ids)
    .eq('user_id', user.id) // Security check

  if (error) {
    console.error("Error marking notifications as read:", error)
    return { success: false, message: 'Gagal memperbarui notifikasi.' }
  }

  revalidatePath('/admin')
  return { success: true, message: 'Notifikasi ditandai sebagai dibaca.' }
}
