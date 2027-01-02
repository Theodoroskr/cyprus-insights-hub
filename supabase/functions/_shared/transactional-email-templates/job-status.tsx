/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Html, Preview, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Props { kind?: string; title?: string; note?: string | null; language?: 'en' | 'el'; edition?: 'cy' | 'gr'; slug?: string; endsOn?: string | null }
const COPY: Record<string, { en: [string, string]; el: [string, string] }> = {
  submitted: { en: ['We received your vacancy', 'An editor will review it. You do not need to do anything now.'], el: ['Λάβαμε την αγγελία σας', 'Θα την ελέγξει η σύνταξη. Δεν χρειάζεται άλλη ενέργεια τώρα.'] },
  changes_requested: { en: ['Changes requested on your vacancy', 'Open My Jobs, make the changes below and submit again.'], el: ['Ζητήθηκαν αλλαγές στην αγγελία σας', 'Ανοίξτε τις αγγελίες σας, κάντε τις παρακάτω αλλαγές και υποβάλετε ξανά.'] },
  published: { en: ['Your vacancy is published', 'It is now live on BusinessHub Jobs.'], el: ['Η αγγελία σας δημοσιεύθηκε', 'Είναι πλέον διαθέσιμη στις θέσεις εργασίας του BusinessHub.'] },
  revision_published: { en: ['Your vacancy edit is live', 'The approved changes now appear on your listing.'], el: ['Οι αλλαγές της αγγελίας σας δημοσιεύθηκαν', 'Οι εγκεκριμένες αλλαγές εμφανίζονται στην αγγελία σας.'] },
  rejected: { en: ['Your vacancy was not accepted', 'The listing credit has been returned to your account.'], el: ['Η αγγελία σας δεν έγινε δεκτή', 'Η πίστωση επιστράφηκε στον λογαριασμό σας.'] },
  expiring: { en: ['Your vacancy ends soon', 'It will stop accepting applications on'], el: ['Η αγγελία σας λήγει σύντομα', 'Θα σταματήσει να δέχεται αιτήσεις στις'] },
  expired: { en: ['Your vacancy has ended', 'It no longer appears in open jobs. You can copy it from My Jobs to advertise again.'], el: ['Η αγγελία σας έληξε', 'Δεν εμφανίζεται πλέον στις ανοικτές θέσεις. Μπορείτε να την αντιγράψετε για νέα δημοσίευση.'] },
}
const copy = (p: Props) => (COPY[p.kind ?? 'submitted'] ?? COPY.submitted)[p.language ?? 'en']
const Email = (p: Props) => {
  const el = p.language === 'el', [head, text] = copy(p)
  const date = p.kind === 'expiring' && p.endsOn ? ` ${new Date(new Date(p.endsOn).getTime() - 1000).toLocaleDateString(el ? 'el-GR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Nicosia' })}.` : ''
  return <Html lang={p.language ?? 'en'} dir="ltr"><Head /><Preview>{head}</Preview><Body style={{ backgroundColor: '#ffffff', fontFamily: 'Georgia, serif' }}><Container style={{ padding: '24px' }}>
    <Text style={{ fontSize: '12px', color: '#1b2a41', fontWeight: 'bold', margin: '0 0 16px' }}>BusinessHub Jobs</Text>
    <Heading style={{ fontSize: '24px', color: '#1b2a41', margin: '0 0 8px' }}>{head}</Heading>
    <Text style={{ fontSize: '16px', fontWeight: 'bold', margin: '0 0 12px' }}>{p.title ?? 'Compliance Officer'}</Text>
    <Text style={{ fontSize: '15px', lineHeight: '1.6' }}>{text}{date}</Text>
    {p.note && <Text style={{ fontSize: '15px', lineHeight: '1.6', borderLeft: '3px solid #1b2a41', paddingLeft: '12px' }}>{p.note}</Text>}
    <Button style={{ backgroundColor: '#1b2a41', color: '#ffffff', fontSize: '14px', padding: '12px 20px', textDecoration: 'none' }} href={`https://bhubnetwork.com/jobs/employer?lang=${p.language ?? 'en'}`}>{el ? 'Οι αγγελίες μου' : 'Open My Jobs'}</Button>
  </Container></Body></Html>
}
export const template = {
  component: Email, subject: (d: Record<string, any>) => `${copy(d as Props)[0]}: ${String(d.title ?? '').slice(0, 100)}`,
  displayName: 'Job listing status', previewData: { kind: 'changes_requested', title: 'Compliance Officer', note: 'Please add the salary range.', language: 'en', edition: 'cy' },
} satisfies TemplateEntry
