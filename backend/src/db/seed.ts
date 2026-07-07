import { v4 as uuidv4 } from 'uuid';
import { db } from './database';
import { queries } from './queries';
import { logger } from '../logger';

const DEMO_LEADS = [
  { name: 'Sarah Chen',       company: 'Salesforce',   title: 'VP of Sales',                   phone: '+1-415-555-0101', email: 'sarah.chen@salesforce.com',    company_size: '10000+',    industry: 'CRM / SaaS' },
  { name: 'Marcus Johnson',   company: 'HubSpot',      title: 'Director of Revenue Operations', phone: '+1-617-555-0102', email: 'marcus.j@hubspot.com',         company_size: '1000-10000', industry: 'Marketing SaaS' },
  { name: 'Priya Patel',      company: 'Stripe',       title: 'Head of Sales Engineering',     phone: '+1-415-555-0103', email: 'priya.p@stripe.com',           company_size: '1000-10000', industry: 'Fintech' },
  { name: 'Tom Williams',     company: 'Acme Corp',    title: 'Junior Sales Rep',               phone: '+1-212-555-0104', email: 'tom.w@acmecorp.com',           company_size: '10-50',     industry: 'Manufacturing' },
  { name: 'Lisa Zhang',       company: 'Gong',         title: 'Chief Revenue Officer',          phone: '+1-650-555-0105', email: 'lisa.z@gong.io',               company_size: '500-1000',  industry: 'Revenue Intelligence' },
  { name: 'David Kim',        company: 'Outreach',     title: 'VP of Marketing',                phone: '+1-206-555-0106', email: 'david.k@outreach.io',          company_size: '500-1000',  industry: 'Sales Engagement' },
  { name: 'Emma Rodriguez',   company: 'Shopify',      title: 'Director of Partnerships',       phone: '+1-647-555-0107', email: 'emma.r@shopify.com',           company_size: '10000+',    industry: 'E-commerce SaaS' },
  { name: 'James Brown',      company: 'Local Bakery', title: 'Owner',                          phone: '+1-718-555-0108', email: 'james@localbakery.com',        company_size: '1-10',      industry: 'Food & Beverage' },
  { name: 'Nina Patel',       company: 'Apollo.io',    title: 'SVP of Sales',                   phone: '+1-415-555-0109', email: 'nina.p@apollo.io',             company_size: '200-500',   industry: 'Sales Intelligence' },
  { name: 'Carlos Mendez',    company: 'ZoomInfo',     title: 'Enterprise Account Executive',   phone: '+1-800-555-0110', email: 'carlos.m@zoominfo.com',        company_size: '1000-10000', industry: 'Data & Intelligence' },
  { name: 'Anna Kowalski',    company: 'Drift',        title: 'VP of Customer Success',         phone: '+1-857-555-0111', email: 'anna.k@drift.com',             company_size: '200-500',   industry: 'Conversational Marketing' },
  { name: 'Robert Taylor',    company: 'TechCorp',     title: 'IT Manager',                     phone: '+1-212-555-0112', email: 'robert.t@techcorp.com',        company_size: '50-200',    industry: 'Technology' },
  { name: 'Sophie Martin',    company: 'Intercom',     title: 'Director of Sales',              phone: '+1-415-555-0113', email: 'sophie.m@intercom.com',        company_size: '500-1000',  industry: 'Customer Engagement' },
  { name: 'Michael Lee',      company: 'Clearbit',     title: 'Chief Marketing Officer',        phone: '+1-415-555-0114', email: 'michael.l@clearbit.com',       company_size: '50-200',    industry: 'Data Enrichment' },
  { name: 'Rachel Green',     company: 'Marketo',      title: 'VP of Demand Generation',        phone: '+1-650-555-0115', email: 'rachel.g@marketo.com',         company_size: '500-1000',  industry: 'Marketing Automation' },
  { name: 'Kevin Park',       company: 'Self-Employed', title: 'Consultant',                    phone: '+1-503-555-0116', email: 'kevin@kevinpark.dev',          company_size: '1-10',      industry: 'Consulting' },
  { name: 'Jennifer Wu',      company: 'Salesloft',    title: 'Director of Revenue',            phone: '+1-404-555-0117', email: 'jennifer.w@salesloft.com',     company_size: '500-1000',  industry: 'Sales Engagement' },
  { name: 'Alex Thompson',    company: 'Gainsight',    title: 'Head of Customer Success Ops',  phone: '+1-650-555-0118', email: 'alex.t@gainsight.com',         company_size: '500-1000',  industry: 'Customer Success' },
  { name: 'Maria Santos',     company: 'Pipedrive',    title: 'VP of Sales EMEA',               phone: '+1-415-555-0119', email: 'maria.s@pipedrive.com',        company_size: '200-500',   industry: 'CRM / SaaS' },
  { name: 'Daniel Cohen',     company: 'Monday.com',   title: 'Enterprise Sales Director',      phone: '+1-212-555-0120', email: 'daniel.c@monday.com',          company_size: '1000-10000', industry: 'Productivity SaaS' },
];

export function seedIfEmpty(): void {
  const row = db.prepare('SELECT COUNT(*) as n FROM leads').get() as { n: number };
  if (row.n > 0) {
    logger.info('Seed skipped — leads already exist', { count: row.n });
    return;
  }
  for (const lead of DEMO_LEADS) {
    queries.insertLead({ id: uuidv4(), ...lead, status: 'new', qualification_score: null, notes: null });
  }
  logger.info('Seeded demo leads', { count: DEMO_LEADS.length });
}
