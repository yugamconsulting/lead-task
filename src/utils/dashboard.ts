import { Lead, DashboardMetrics } from '../types';

export function calculateDashboardMetrics(leads: Lead[], userId?: string): DashboardMetrics {
  const filteredLeads = userId 
    ? leads.filter(l => l.assignedTo === userId || !l.assignedTo)
    : leads;

  const now = new Date();
  const today = now.toISOString().split('T')[0];
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  // Basic counts
  const newLeadsToday = filteredLeads.filter(l => 
    l.status === 'new' && l.createdAt.startsWith(today)
  ).length;

  const newLeadsThisWeek = filteredLeads.filter(l => 
    l.status === 'new' && l.createdAt >= weekAgo
  ).length;

  const newLeadsThisMonth = filteredLeads.filter(l => 
    l.status === 'new' && l.createdAt >= monthAgo
  ).length;

  const contactedLeads = filteredLeads.filter(l => l.status === 'contacted').length;
  const qualifiedLeads = filteredLeads.filter(l => l.status === 'qualified').length;
  const wonLeads = filteredLeads.filter(l => l.status === 'won').length;
  const lostLeads = filteredLeads.filter(l => l.status === 'lost').length;

  // Values
  const totalPipelineValue = filteredLeads.reduce((sum, l) => sum + l.value, 0);
  const wonRevenue = filteredLeads
    .filter(l => l.status === 'won')
    .reduce((sum, l) => sum + l.value, 0);

  const avgDealValue = wonLeads > 0 ? wonRevenue / wonLeads : 0;

  // Conversion rate
  const totalWithOutcome = wonLeads + lostLeads;
  const conversionRate = totalWithOutcome > 0 ? (wonLeads / totalWithOutcome) * 100 : 0;

  // Top performers
  const userStats: Record<string, { name: string; wonCount: number; wonValue: number }> = {};
  
  filteredLeads.forEach(lead => {
    if (lead.assignedTo && lead.status === 'won') {
      if (!userStats[lead.assignedTo]) {
        userStats[lead.assignedTo] = { name: lead.assignedTo, wonCount: 0, wonValue: 0 };
      }
      userStats[lead.assignedTo].wonCount++;
      userStats[lead.assignedTo].wonValue += lead.value;
    }
  });

  const topPerformers = Object.entries(userStats)
    .map(([userId, stats]) => ({
      userId,
      userName: stats.name,
      wonCount: stats.wonCount,
      wonValue: stats.wonValue,
    }))
    .sort((a, b) => b.wonValue - a.wonValue)
    .slice(0, 5);

  // Leads by source
  const sourceCount: Record<string, number> = {};
  filteredLeads.forEach(lead => {
    sourceCount[lead.source] = (sourceCount[lead.source] || 0) + 1;
  });

  const leadsBySource = Object.entries(sourceCount)
    .map(([source, count]) => ({ source, count }))
    .sort((a, b) => b.count - a.count);

  // Leads by sector
  const sectorCount: Record<string, number> = {};
  filteredLeads.forEach(lead => {
    if (lead.sector) {
      sectorCount[lead.sector] = (sectorCount[lead.sector] || 0) + 1;
    }
  });

  const leadsBySector = Object.entries(sectorCount)
    .map(([sector, count]) => ({ sector, count }))
    .sort((a, b) => b.count - a.count);

  // Activity by day (last 7 days)
  const activityByDay = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const dateStr = date.toISOString().split('T')[0];
    const dayLeads = filteredLeads.filter(l => l.createdAt.startsWith(dateStr));
    
    activityByDay.push({
      date: date.toLocaleDateString('en-IN', { weekday: 'short' }),
      calls: dayLeads.filter(l => l.status === 'contacted').length,
      visits: dayLeads.filter(l => l.outreachType === 'WALK-IN' || l.outreachType === 'CALL-VISIT').length,
    });
  }

  return {
    totalLeads: filteredLeads.length,
    newLeadsToday,
    newLeadsThisWeek,
    newLeadsThisMonth,
    contactedLeads,
    qualifiedLeads,
    wonLeads,
    lostLeads,
    conversionRate: Math.round(conversionRate * 10) / 10,
    totalPipelineValue,
    wonRevenue,
    avgDealValue: Math.round(avgDealValue),
    topPerformers,
    leadsBySource,
    leadsBySector,
    activityByDay,
  };
}
