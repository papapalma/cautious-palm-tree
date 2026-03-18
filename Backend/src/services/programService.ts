import { supabase, supabaseAdmin } from '@/lib/supabase';
import { db } from '@/lib/db';
import { Program } from '@/types';
import { CreateProgramInput, UpdateProgramInput } from '@/utils/validators';

export class ProgramService {
  async getAllPrograms(filters?: {
    status?: string;
    search?: string;
  }): Promise<Program[]> {
    let query = supabase
      .from('programs')
      .select('*');
    
    if (filters?.status) {
      query = query.eq('status', filters.status);
    }
    
    if (filters?.search) {
      query = query.or(`name.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
    }
    
    query = query.order('start_date', { ascending: false });
    
    const { data, error } = await query;
    
    if (error) throw error;
    return data || [];
  }

  async getProgramById(id: string): Promise<Program | null> {
    const { data, error } = await supabase
      .from('programs')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }

  async createProgram(programData: CreateProgramInput): Promise<Program> {
    const status = this.calculateProgramStatus(
      programData.start_date,
      programData.end_date
    );
    
    const newProgram = {
      ...programData,
      status,
      max_trainees: programData.max_trainees || 30,
    };
    
    // Use supabaseAdmin to bypass RLS policies
    const { data, error } = await supabaseAdmin
      .from('programs')
      .insert(newProgram)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async updateProgram(id: string, programData: UpdateProgramInput): Promise<Program> {
    const existingProgram = await this.getProgramById(id);
    if (!existingProgram) {
      throw new Error('Program not found');
    }
    
    const updateData: any = { ...programData };
    
    if (programData.start_date || programData.end_date) {
      const startDate = programData.start_date || existingProgram.start_date;
      const endDate = programData.end_date || existingProgram.end_date;
      updateData.status = this.calculateProgramStatus(startDate, endDate);
    }
    
    return db.update<Program>('programs', id, updateData);
  }

  async deleteProgram(id: string): Promise<void> {
    await db.delete('programs', id);
  }

  private calculateProgramStatus(
    startDate: string,
    endDate: string
  ): 'upcoming' | 'active' | 'completed' {
    const now = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    if (now < start) return 'upcoming';
    if (now > end) return 'completed';
    return 'active';
  }

  async getProgramStats(programId: string): Promise<{
    totalTrainees: number;
    activeTrainees: number;
    graduatedTrainees: number;
  }> {
    const { data: trainees, error } = await supabase
      .from('trainees')
      .select('status')
      .eq('program_id', programId);
    
    if (error) throw error;
    
    return {
      totalTrainees: trainees?.length || 0,
      activeTrainees: trainees?.filter((t: any) => t.status === 'active').length || 0,
      graduatedTrainees: trainees?.filter((t: any) => t.status === 'graduated').length || 0,
    };
  }
}

export const programService = new ProgramService();
