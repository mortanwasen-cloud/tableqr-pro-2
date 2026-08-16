import { supabase } from './supabase';
import { RealtimeChannel } from '@supabase/supabase-js';

export function subscribeToOrder(
  orderId: string,
  onUpdate: (payload: any) => void
): { unsubscribe: () => void } {
  const channelName = `order_tracking_${orderId}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  
  const channel = supabase.channel(channelName);
  
  channel
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'Order',
        filter: `id=eq.${orderId}`,
      },
      (payload) => {
        onUpdate(payload.new);
      }
    )
    .subscribe();

  return {
    unsubscribe: () => {
      channel.unsubscribe();
      supabase.removeChannel(channel);
    },
  };
}

export function subscribeToAllOrders(
  onInsert: (payload: any) => void,
  onUpdate: (payload: any) => void
): { unsubscribe: () => void } {
  const channelName = `all_orders_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  
  const channel = supabase.channel(channelName);

  channel
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'Order',
      },
      (payload) => {
        onInsert(payload.new);
      }
    )
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'Order',
      },
      (payload) => {
        onUpdate(payload.new);
      }
    )
    .subscribe();

  return {
    unsubscribe: () => {
      channel.unsubscribe();
      supabase.removeChannel(channel);
    },
  };
}
