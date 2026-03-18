import { supabase } from '@/lib/supabase';
import { db } from '@/lib/db';
import { Anomaly } from '@/types';
import { ResolveAnomalyInput } from '@/utils/validators';

export class AnomalyService {
  async getAllAnomalies(filters?: {
    type?: string;
    category?: string | string[];
    severity?: string | string[];
    status?: string | string[];
    dateFrom?: string;
    dateTo?: string;
    search?: string;
  }): Promise<Anomaly[]> {
    let query = supabase.from('anomalies').select('*');
    
    if (filters?.type) {
      query = query.eq('anomaly_type', filters.type);
    }

    if (filters?.category) {
      if (Array.isArray(filters.category)) {
        query = query.in('category', filters.category);
      } else {
        query = query.eq('category', filters.category);
      }
    }
    
    if (filters?.severity) {
      if (Array.isArray(filters.severity)) {
        query = query.in('severity', filters.severity);
      } else {
        query = query.eq('severity', filters.severity);
      }
    }
    
    if (filters?.status) {
      if (Array.isArray(filters.status)) {
        query = query.in('status', filters.status);
      } else {
        query = query.eq('status', filters.status);
      }
    }
    
    if (filters?.dateFrom) {
      query = query.gte('detected_at', filters.dateFrom);
    }
    
    if (filters?.dateTo) {
      query = query.lte('detected_at', filters.dateTo);
    }
    
    if (filters?.search) {
      query = query.ilike('description', `%${filters.search}%`);
    }
    
    query = query.order('detected_at', { ascending: false });
    
    const { data, error } = await query;
    
    if (error) throw error;
    return data || [];
  }

  async getAnomalyById(id: string): Promise<Anomaly | null> {
    return db.findById<Anomaly>('anomalies', id);
  }

  async createAnomaly(anomalyData: Partial<Anomaly>): Promise<Anomaly> {
    const newAnomaly: Partial<Anomaly> = {
      ...anomalyData,
      status: 'open',
      detected_at: new Date().toISOString(),
    };
    
    return db.create<Anomaly>('anomalies', newAnomaly);
  }

  async resolveAnomaly(
    id: string,
    resolveData: ResolveAnomalyInput,
    userId: string
  ): Promise<Anomaly> {
    const anomaly = await this.getAnomalyById(id);
    if (!anomaly) {
      throw new Error('Anomaly not found');
    }
    
    if (anomaly.status === 'resolved' || anomaly.status === 'dismissed') {
      throw new Error('Anomaly already resolved');
    }
    
    const targetStatus = resolveData.status ?? (resolveData.resolution_type === 'dismiss' ? 'dismissed' : 'resolved');
    
    return db.update<Anomaly>('anomalies', id, {
      status: targetStatus,
      resolution_notes: resolveData.resolution_notes,
      resolved_at: new Date().toISOString(),
      resolved_by: userId,
    });
  }

  async reopenAnomaly(id: string, userId: string): Promise<Anomaly> {
    const anomaly = await this.getAnomalyById(id);
    if (!anomaly) {
      throw new Error('Anomaly not found');
    }

    if (anomaly.status !== 'resolved' && anomaly.status !== 'dismissed') {
      throw new Error('Only resolved or dismissed anomalies can be reopened');
    }

    return db.update<Anomaly>('anomalies', id, {
      status: 'open',
      resolved_at: null,
      resolved_by: null,
      resolution_notes: null,
    });
  }

  async detectQuantityDiscrepancies(): Promise<Anomaly[]> {
    const { data: items, error } = await supabase
      .from('items')
      .select('*');
    
    if (error) throw error;
    
    const anomalies: Anomaly[] = [];
    
    for (const item of items || []) {
      const discrepancy = Math.abs(item.quantity - item.available_quantity);
      
      if (discrepancy > item.quantity * 0.1) { // More than 10% discrepancy
        // Skip if an unresolved anomaly already exists for this item
        const { data: existing } = await supabase
          .from('anomalies')
          .select('id')
          .eq('anomaly_type', 'quantity_mismatch')
          .eq('entity_id', item.id)
          .in('status', ['open', 'in_progress'])
          .maybeSingle();
        
        if (existing) continue;
        
        const anomaly = await this.createAnomaly({
          category: 'inventory',
          anomaly_type: 'quantity_mismatch',
          entity_type: 'item',
          entity_id: item.id,
          entity_identifier: item.name,
          severity: discrepancy > item.quantity * 0.3 ? 'critical' : 'warning',
          description: `Quantity discrepancy for "${item.name}": expected ${item.quantity}, available ${item.available_quantity}, discrepancy ${discrepancy}`,
          recommendation: 'Verify physical inventory count and update the available quantity to match the actual stock.',
          metadata: { item_id: item.id, expected: item.quantity, available: item.available_quantity, discrepancy },
        });
        anomalies.push(anomaly);
      }
    }
    
    return anomalies;
  }

  async detectOverdueLendings(): Promise<Anomaly[]> {
    const { data: lendings, error } = await supabase
      .from('lendings')
      .select('*, trainees(first_name, last_name)')
      .in('status', ['active', 'partially_returned'])
      .lt('expected_return_date', new Date().toISOString());
    
    if (error) throw error;
    
    const anomalies: Anomaly[] = [];
    
    for (const lending of lendings || []) {
      // Skip if an unresolved anomaly already exists for this lending
      const { data: existing } = await supabase
        .from('anomalies')
        .select('id')
        .eq('anomaly_type', 'overdue')
        .eq('entity_id', lending.id)
        .in('status', ['open', 'in_progress'])
        .maybeSingle();
      
      if (existing) continue;
      
      const daysOverdue = Math.floor(
        (new Date().getTime() - new Date(lending.expected_return_date).getTime()) / 
        (1000 * 60 * 60 * 24)
      );

      const traineeName = lending.trainees
        ? `${lending.trainees.first_name} ${lending.trainees.last_name}`
        : 'Unknown Trainee';
      
      const anomaly = await this.createAnomaly({
        category: 'lending',
        anomaly_type: 'overdue',
        entity_type: 'lending',
        entity_id: lending.id,
        entity_identifier: `Lending #${lending.id.slice(0, 8)}`,
        severity: daysOverdue > 7 ? 'critical' : daysOverdue > 3 ? 'warning' : 'info',
        description: `Lending by ${traineeName} is ${daysOverdue} day(s) overdue (expected return: ${lending.expected_return_date})`,
        recommendation: 'Contact the trainee immediately and request return or renewal of the borrowed item.',
        metadata: { lending_id: lending.id, days_overdue: daysOverdue, trainee_name: traineeName, expected_return_date: lending.expected_return_date },
      });
      anomalies.push(anomaly);
    }
    
    return anomalies;
  }

  async detectTraineeNameEmailMismatch(): Promise<Anomaly[]> {
    const { data: trainees, error } = await supabase
      .from('trainees')
      .select('id, first_name, last_name, middle_name, email');
    
    if (error) throw error;
    
    const anomalies: Anomaly[] = [];
    
    for (const trainee of trainees || []) {
      if (!trainee.email) continue;

      // Extract email prefix (part before @)
      const emailPrefix = trainee.email.split('@')[0].toLowerCase();
      
      // Normalize names for comparison (letters only, lowercase)
      const firstName = (trainee.first_name || '').toLowerCase().replace(/[^a-z]/g, '');
      const lastName = (trainee.last_name || '').toLowerCase().replace(/[^a-z]/g, '');
      const middleName = (trainee.middle_name || '').toLowerCase().replace(/[^a-z]/g, '');
      
      // Normalize email prefix (letters only)
      const normalizedEmail = emailPrefix.replace(/[^a-z]/g, '');
      
      // Check if email contains any part of the name
      const hasFirstName = normalizedEmail.includes(firstName) || firstName.includes(normalizedEmail);
      const hasLastName = normalizedEmail.includes(lastName) || lastName.includes(normalizedEmail);
      const hasMiddleName = middleName.length >= 3 && (normalizedEmail.includes(middleName) || middleName.includes(normalizedEmail));
      
      // Require at least 4-char email prefix to reduce false positives
      if (!hasFirstName && !hasLastName && !hasMiddleName && normalizedEmail.length >= 4) {
        // Skip if an unresolved anomaly already exists for this trainee
        const { data: existing } = await supabase
          .from('anomalies')
          .select('id')
          .eq('anomaly_type', 'name_email_mismatch')
          .eq('entity_id', trainee.id)
          .in('status', ['open', 'in_progress'])
          .maybeSingle();
        
        if (existing) continue;
        
        const anomaly = await this.createAnomaly({
          category: 'trainee',
          anomaly_type: 'name_email_mismatch',
          entity_type: 'trainee',
          entity_id: trainee.id,
          entity_identifier: `${trainee.first_name} ${trainee.last_name}`,
          severity: 'warning',
          description: `Trainee "${trainee.first_name} ${trainee.last_name}" has email "${trainee.email}" that does not appear to match their name`,
          recommendation: 'Verify the trainee\'s identity and correct the email address if it belongs to a different person.',
          metadata: { trainee_id: trainee.id, email: trainee.email },
        });
        anomalies.push(anomaly);
      }
    }
    
    return anomalies;
  }

  async runAllDetections(): Promise<{
    total_found: number;
    by_type: Record<string, number>;
    anomalies: Anomaly[];
  }> {
    const [quantityAnomalies, overdueAnomalies, nameEmailAnomalies] = await Promise.all([
      this.detectQuantityDiscrepancies(),
      this.detectOverdueLendings(),
      this.detectTraineeNameEmailMismatch(),
    ]);
    
    const allAnomalies = [...quantityAnomalies, ...overdueAnomalies, ...nameEmailAnomalies];
    
    const byType: Record<string, number> = {};
    allAnomalies.forEach(anomaly => {
      byType[anomaly.anomaly_type] = (byType[anomaly.anomaly_type] || 0) + 1;
    });
    
    return {
      total_found: allAnomalies.length,
      by_type: byType,
      anomalies: allAnomalies,
    };
  }

  async getAnomalyStats(): Promise<{
    total: number;
    byStatus: Record<string, number>;
    bySeverity: Record<string, number>;
    byType: Record<string, number>;
  }> {
    const anomalies = await this.getAllAnomalies();
    
    const byStatus: Record<string, number> = {};
    const bySeverity: Record<string, number> = {};
    const byType: Record<string, number> = {};
    
    anomalies.forEach(anomaly => {
      byStatus[anomaly.status] = (byStatus[anomaly.status] || 0) + 1;
      bySeverity[anomaly.severity] = (bySeverity[anomaly.severity] || 0) + 1;
      byType[anomaly.anomaly_type] = (byType[anomaly.anomaly_type] || 0) + 1;
    });
    
    return {
      total: anomalies.length,
      byStatus,
      bySeverity,
      byType,
    };
  }
}

export const anomalyService = new AnomalyService();
