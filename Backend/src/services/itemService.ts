import { supabase, supabaseAdmin } from '@/lib/supabase';
import { db } from '@/lib/db';
import { Item } from '@/types';
import { CreateItemInput, UpdateItemInput } from '@/utils/validators';

export class ItemService {
  async getAllItems(filters?: {
    category?: string;
    status?: string;
    search?: string;
  }): Promise<Item[]> {
    let query = supabase.from('items').select('*');
    
    if (filters?.category) {
      query = query.eq('category', filters.category);
    }
    
    if (filters?.status) {
      query = query.eq('status', filters.status);
    }
    
    if (filters?.search) {
      query = query.or(`name.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
    }
    
    query = query.order('created_at', { ascending: false });
    
    const { data, error } = await query;
    
    if (error) throw error;
    return data || [];
  }

  async getItemById(id: string): Promise<Item | null> {
    return db.findById<Item>('items', id);
  }

  async createItem(itemData: CreateItemInput, userId: string): Promise<Item> {
    const qrCode = `ITEM-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const newItem = {
      ...itemData,
      qr_code: qrCode,
      available_quantity: itemData.quantity,
      status: this.calculateItemStatus(itemData.quantity, itemData.minimum_quantity || 10),
      created_by: userId,
    };
    
    // Use supabaseAdmin to bypass RLS policies
    const { data, error } = await supabaseAdmin
      .from('items')
      .insert(newItem)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async updateItem(id: string, itemData: UpdateItemInput): Promise<Item> {
    const existingItem = await this.getItemById(id);
    if (!existingItem) {
      throw new Error('Item not found');
    }
    
    const updateData: any = { ...itemData };
    
    if (itemData.quantity !== undefined) {
      updateData.status = this.calculateItemStatus(
        itemData.quantity,
        itemData.minimum_quantity || existingItem.minimum_quantity
      );
    }
    
    return db.update<Item>('items', id, updateData);
  }

  async deleteItem(id: string): Promise<void> {
    await db.delete('items', id);
  }

  async updateItemQuantity(
    itemId: string,
    quantityChange: number,
    type: 'borrow' | 'return'
  ): Promise<Item> {
    const item = await this.getItemById(itemId);
    if (!item) {
      throw new Error('Item not found');
    }
    
    const newAvailableQuantity = type === 'borrow' 
      ? item.available_quantity - quantityChange
      : item.available_quantity + quantityChange;
    
    if (newAvailableQuantity < 0) {
      throw new Error('Insufficient quantity available');
    }
    
    if (newAvailableQuantity > item.quantity) {
      throw new Error('Return quantity exceeds borrowed quantity');
    }
    
    const status = this.calculateItemStatus(newAvailableQuantity, item.minimum_quantity);
    
    return db.update<Item>('items', itemId, {
      available_quantity: newAvailableQuantity,
      status,
    });
  }

  private calculateItemStatus(
    quantity: number,
    minimumQuantity: number
  ): 'available' | 'low_stock' | 'out_of_stock' {
    if (quantity === 0) return 'out_of_stock';
    if (quantity <= minimumQuantity) return 'low_stock';
    return 'available';
  }

  async getItemByQRCode(qrCode: string): Promise<Item | null> {
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .eq('qr_code', qrCode)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }
}

export const itemService = new ItemService();
