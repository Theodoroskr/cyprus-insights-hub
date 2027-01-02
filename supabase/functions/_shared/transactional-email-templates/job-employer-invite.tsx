/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Html, Preview, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

// Sent once when an editor gives a named person access to an employer's job listings.
interface Props { employer?: string; email?: string; credits?: { country: string; count: number }[] }
const plural = (n: number) => `${n} free job listing${n === 1 ? '' : 's'}`
const Email = ({ employer = 'your company', email, credits = [] }: Props) => (
  <Html lang="en" dir="ltr"><Head /><Preview>{`Your access to BusinessHub Jobs for ${employer}`}</Preview>
    <Body style={{ backgroundColor: '#ffffff', fontFamily: 'Georgia, serif' }}><Container style={{ padding: '24px', maxWidth: '560px' }}>
      <Text style={{ fontSize: '12px', color: '#1b2a41', fontWeight: 'bold', margin: '0 0 16px' }}>BusinessHub Jobs</Text>
      <Heading style={{ fontSize: '24px', color: '#1b2a41', margin: '0 0 12px' }}>{`You can now post vacancies for ${employer}`}</Heading>
      <Text style={text}>{`The BusinessHub editorial team has given you access to post job vacancies for ${employer}.`}</Text>
      {credits.length > 0 && <Text style={text}>{`Your account includes ${credits.map((c) => `${plural(c.count)} in ${c.country}`).join(' and ')}. Each listing runs for 30 days, or until your application deadline if that is sooner.`}</Text>}
      <Text style={text}>{`To start, create an account or sign in${email ? ` with ${email}` : ''}, then open My Jobs. Every vacancy is checked by an editor before it is published, and candidates apply on your own website.`}</Text>
      <Button style={{ backgroundColor: '#1b2a41', color: '#ffffff', fontSize: '14px', padding: '12px 20px', textDecoration: 'none' }} href="https://bhubnetwork.com/jobs/employer?lang=en">Open My Jobs</Button>
      <Text style={{ ...text, fontSize: '13px', color: '#555555', marginTop: '20px' }}>Questions? Reply to info@businesshub.cy.</Text>
    </Container></Body></Html>
)
const text = { fontSize: '15px', lineHeight: '1.6', color: '#222222' }
export const template = {
  component: Email,
  subject: (d: Record<string, any>) => `Your BusinessHub Jobs access for ${String(d.employer ?? 'your company').slice(0, 120)}`,
  displayName: 'Job employer access',
  previewData: { employer: 'Infocredit Group', email: 'name@example.com', credits: [{ country: 'Cyprus', count: 3 }] },
} satisfies TemplateEntry
