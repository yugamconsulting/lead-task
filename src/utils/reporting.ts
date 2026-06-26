import { Lead } from '../types';

export interface PerformanceReport {
  period: {
    start: string;
    end: string;
  };
  summary: {
    totalLeads: number;
    convertedLeads: number;
    conversionRate: number;
    totalRevenue: number;
    avgDealSize: number;
  };
  bySource: {
    source: string;
    totalLeads: number;
    converted: number;
    conversionRate: number;
    revenue: number;
    roi: number;
  }[];
  byIntern: {
    userId: string;
    userName: string;
    totalLeads: number;
    converted: number;
    conversionRate: number;
    revenue: number;
    avgDealSize: number;
  }[];
  bySector: {
    sector: string;
    totalLeads: number;
    converted: number;
    conversionRate: number;
    revenue: number;
  }[];
  dailyActivity: {
    date: string;
    newLeads: number;
    contacted: number;
    converted: number;
  }[];
}

export function generatePerformanceReport(
  leads: Lead[],
  startDate: string,
  endDate: string
): PerformanceReport {
  const filteredLeads = leads.filter(lead => {
    const leadDate = new Date(lead.createdAt);
    return leadDate >= new Date(startDate) && leadDate <= new Date(endDate);
  });

  const convertedLeads = filteredLeads.filter(l => l.status === 'won');
  const totalRevenue = convertedLeads.reduce((sum, l) => sum + l.value, 0);

  // By Source
  const sourceStats: Record<string, { total: number; converted: number; revenue: number }> = {};
  filteredLeads.forEach(lead => {
    if (!sourceStats[lead.source]) {
      sourceStats[lead.source] = { total: 0, converted: 0, revenue: 0 };
    }
    sourceStats[lead.source].total++;
    if (lead.status === 'won') {
      sourceStats[lead.source].converted++;
      sourceStats[lead.source].revenue += lead.value;
    }
  });

  const bySource = Object.entries(sourceStats).map(([source, stats]) => ({
    source,
    totalLeads: stats.total,
    converted: stats.converted,
    conversionRate: stats.total > 0 ? Math.round((stats.converted / stats.total) * 100 * 10) / 10 : 0,
    revenue: stats.revenue,
    roi: stats.revenue > 0 ? Math.round((stats.revenue / (stats.total * 100)) * 100) / 100 : 0, // Assuming ₹100 cost per lead
  })).sort((a, b) => b.revenue - a.revenue);

  // By Intern (assignedTo)
  const internStats: Record<string, { name: string; total: number; converted: number; revenue: number }> = {};
  filteredLeads.forEach(lead => {
    const userId = lead.assignedTo || 'unassigned';
    if (!internStats[userId]) {
      internStats[userId] = { name: lead.assignedTo || 'Unassigned', total: 0, converted: 0, revenue: 0 };
    }
    internStats[userId].total++;
    if (lead.status === 'won') {
      internStats[userId].converted++;
      internStats[userId].revenue += lead.value;
    }
  });

  const byIntern = Object.entries(internStats)
    .map(([userId, stats]) => ({
      userId,
      userName: stats.name,
      totalLeads: stats.total,
      converted: stats.converted,
      conversionRate: stats.total > 0 ? Math.round((stats.converted / stats.total) * 100 * 10) / 10 : 0,
      revenue: stats.revenue,
      avgDealSize: stats.converted > 0 ? Math.round(stats.revenue / stats.converted) : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  // By Sector
  const sectorStats: Record<string, { total: number; converted: number; revenue: number }> = {};
  filteredLeads.forEach(lead => {
    const sector = lead.sector || 'Unknown';
    if (!sectorStats[sector]) {
      sectorStats[sector] = { total: 0, converted: 0, revenue: 0 };
    }
    sectorStats[sector].total++;
    if (lead.status === 'won') {
      sectorStats[sector].converted++;
      sectorStats[sector].revenue += lead.value;
    }
  });

  const bySector = Object.entries(sectorStats)
    .map(([sector, stats]) => ({
      sector,
      totalLeads: stats.total,
      converted: stats.converted,
      conversionRate: stats.total > 0 ? Math.round((stats.converted / stats.total) * 100 * 10) / 10 : 0,
      revenue: stats.revenue,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  // Daily Activity
  const dailyStats: Record<string, { newLeads: number; contacted: number; converted: number }> = {};
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const dateStr = d.toISOString().split('T')[0];
    dailyStats[dateStr] = { newLeads: 0, contacted: 0, converted: 0 };
  }

  filteredLeads.forEach(lead => {
    const dateStr = lead.createdAt.split('T')[0];
    if (dailyStats[dateStr]) {
      if (lead.status === 'new') dailyStats[dateStr].newLeads++;
      if (lead.status === 'contacted') dailyStats[dateStr].contacted++;
      if (lead.status === 'won') dailyStats[dateStr].converted++;
    }
  });

  const dailyActivity = Object.entries(dailyStats)
    .map(([date, stats]) => ({
      date: new Date(date).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' }),
      newLeads: stats.newLeads,
      contacted: stats.contacted,
      converted: stats.converted,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return {
    period: { start: startDate, end: endDate },
    summary: {
      totalLeads: filteredLeads.length,
      convertedLeads: convertedLeads.length,
      conversionRate: filteredLeads.length > 0 ? Math.round((convertedLeads.length / filteredLeads.length) * 100 * 10) / 10 : 0,
      totalRevenue,
      avgDealSize: convertedLeads.length > 0 ? Math.round(totalRevenue / convertedLeads.length) : 0,
    },
    bySource,
    byIntern,
    bySector,
    dailyActivity,
  };
}

export function exportReportToCSV(report: PerformanceReport): string {
  let csv = 'Performance Report\n';
  csv += `Period: ${report.period.start} to ${report.period.end}\n\n`;
  
  csv += 'SUMMARY\n';
  csv += `Total Leads,${report.summary.totalLeads}\n`;
  csv += `Converted Leads,${report.summary.convertedLeads}\n`;
  csv += `Conversion Rate,${report.summary.conversionRate}%\n`;
  csv += `Total Revenue,₹${report.summary.totalRevenue}\n`;
  csv += `Avg Deal Size,₹${report.summary.avgDealSize}\n\n`;
  
  csv += 'BY SOURCE\n';
  csv += 'Source,Total Leads,Converted,Conversion Rate,Revenue,ROI\n';
  report.bySource.forEach(s => {
    csv += `${s.source},${s.totalLeads},${s.converted},${s.conversionRate}%,₹${s.revenue},${s.roi}\n`;
  });
  
  return csv;
}
