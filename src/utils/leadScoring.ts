import { Lead, LeadScore } from '../types';

export function calculateLeadScore(lead: Lead): LeadScore {
  let score = 0;
  const factors = {
    budget: 0,
    urgency: 0,
    authority: 0,
    need: 0,
    engagement: 0,
  };

  // Budget Score (0-20 points)
  if (lead.value >= 10000) factors.budget = 20;
  else if (lead.value >= 7000) factors.budget = 15;
  else if (lead.value >= 5000) factors.budget = 10;
  else factors.budget = 5;

  // Urgency Score (0-20 points) - based on outreach type
  if (lead.outreachType === 'CALL-TODAY') factors.urgency = 20;
  else if (lead.outreachType === 'FIRST-VISIT') factors.urgency = 18;
  else if (lead.outreachType === 'WALK-IN') factors.urgency = 15;
  else if (lead.outreachType === 'CALL-VISIT') factors.urgency = 12;
  else factors.urgency = 8;

  // Authority Score (0-20 points) - based on priority
  if (lead.priority === 'High') factors.authority = 20;
  else if (lead.priority === 'Medium') factors.authority = 15;
  else factors.authority = 10;

  // Need Score (0-20 points) - based on sector
  const highNeedSectors = ['Salon & Bridal', 'Dental & Healthcare', 'Real Estate', 'Coaching Centre'];
  const mediumNeedSectors = ['Restaurant & Cafe', 'Gym & Fitness', 'Jewellery'];
  
  if (highNeedSectors.includes(lead.sector || '')) factors.need = 20;
  else if (mediumNeedSectors.includes(lead.sector || '')) factors.need = 15;
  else factors.need = 10;

  // Engagement Score (0-20 points) - based on status
  switch (lead.status) {
    case 'negotiation': factors.engagement = 20; break;
    case 'proposal': factors.engagement = 18; break;
    case 'qualified': factors.engagement = 15; break;
    case 'contacted': factors.engagement = 10; break;
    case 'new': factors.engagement = 5; break;
    default: factors.engagement = 0;
  }

  // Calculate total score
  score = factors.budget + factors.urgency + factors.authority + factors.need + factors.engagement;

  // Determine tier
  let tier: LeadScore['tier'] = 'COLD';
  if (score >= 75) tier = 'HOT';
  else if (score >= 50) tier = 'WARM';

  return {
    score,
    factors,
    tier,
  };
}

export function getScoreColor(score: number): string {
  if (score >= 75) return 'text-red-600 bg-red-50';
  if (score >= 50) return 'text-orange-600 bg-orange-50';
  return 'text-blue-600 bg-blue-50';
}

export function getScoreLabel(score: number): string {
  if (score >= 75) return '🔥 HOT';
  if (score >= 50) return '⚡ WARM';
  return '❄️ COLD';
}
