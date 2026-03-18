import { supabase, supabaseAdmin } from '@/lib/supabase';
import { db } from '@/lib/db';
import { Trainee } from '@/types';
import { CreateTraineeInput, UpdateTraineeInput } from '@/utils/validators';
import { hashPassword } from '@/lib/auth';

export class TraineeService {
  async getAllTrainees(filters?: {
    program_id?: string;
    status?: string;
    search?: string;
  }): Promise<Trainee[]> {
    let query = supabase.from('trainees').select('*');
    
    if (filters?.program_id) {
      query = query.eq('program_id', filters.program_id);
    }
    
    if (filters?.status) {
      query = query.eq('status', filters.status);
    }
    
    if (filters?.search) {
      query = query.or(
        `first_name.ilike.%${filters.search}%,last_name.ilike.%${filters.search}%,email.ilike.%${filters.search}%`
      );
    }
    
    query = query.order('created_at', { ascending: false });
    
    const { data, error } = await query;
    
    if (error) throw error;
    return data || [];
  }

  async getTraineeById(id: string): Promise<Trainee | null> {
    return db.findById<Trainee>('trainees', id);
  }

  async getTraineeByEmail(email: string): Promise<Trainee | null> {
    const { data, error } = await supabase
      .from('trainees')
      .select('*')
      .eq('email', email.toLowerCase())
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }

  async createTrainee(traineeData: CreateTraineeInput): Promise<{ trainee: Trainee; temp_password: string }> {
    // Check if email already exists
    const existingTrainee = await this.getTraineeByEmail(traineeData.email);
    if (existingTrainee) {
      throw new Error('A trainee with this email already exists');
    }
    
    const qrCode = `TRAINEE-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const newTrainee: Partial<Trainee> = {
      ...traineeData,
      email: traineeData.email.toLowerCase(),
      qr_code: qrCode,
      status: 'active',
      enrollment_date: traineeData.enrollment_date || new Date().toISOString(),
    };
    
    // Use supabaseAdmin to bypass RLS policies
    const { data, error } = await supabaseAdmin
      .from('trainees')
      .insert(newTrainee)
      .select()
      .single();
    
    if (error) throw error;
    const trainee: Trainee = data;

    // Create a user account so the trainee can log in
    const tempPassword = `BMDC-${Math.random().toString(36).slice(2, 7).toUpperCase()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    const password_hash = await hashPassword(tempPassword);

    const usernameBase = `${traineeData.first_name.toLowerCase().replace(/[^a-z0-9]/g, '')}${traineeData.last_name.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
    const username = `${usernameBase}${Math.floor(1000 + Math.random() * 9000)}`;

    const { data: userRecord, error: userError } = await supabaseAdmin
      .from('users')
      .insert({ email: trainee.email, username, password_hash, role: 'trainee' })
      .select('id')
      .single();

    if (userError) throw userError;

    const { error: accountError } = await supabaseAdmin
      .from('trainee_accounts')
      .insert({ trainee_id: trainee.id, user_id: userRecord.id });

    if (accountError) throw accountError;

    return { trainee, temp_password: tempPassword };
  }

  async updateTrainee(id: string, traineeData: UpdateTraineeInput): Promise<Trainee> {
    console.log('🔄 Updating trainee:', { id, data: traineeData });
    
    const existingTrainee = await this.getTraineeById(id);
    if (!existingTrainee) {
      console.error('❌ Trainee not found:', id);
      throw new Error('Trainee not found');
    }
    
    console.log('✅ Found existing trainee:', existingTrainee.email);
    
    // Use supabaseAdmin to bypass RLS policies
    const { data, error } = await supabaseAdmin
      .from('trainees')
      .update(traineeData)
      .eq('id', id)
      .select()
      .single();
    
    if (error) {
      console.error('❌ Supabase update error:', error);
      throw error;
    }
    
    console.log('✅ Trainee updated successfully');
    return data;
  }

  async deleteTrainee(id: string): Promise<void> {
    await db.delete('trainees', id);
  }

  async getTraineeByQRCode(qrCode: string): Promise<Trainee | null> {
    const { data, error } = await supabase
      .from('trainees')
      .select('*')
      .eq('qr_code', qrCode)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }

  async getTraineesByProgram(programId: string): Promise<Trainee[]> {
    return this.getAllTrainees({ program_id: programId });
  }
}

export const traineeService = new TraineeService();
