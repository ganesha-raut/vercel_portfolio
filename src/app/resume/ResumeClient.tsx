'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Printer,
  ArrowLeft,
  Sparkles,
  Globe,
  Mail,
  Phone,
  MapPin,
  Github,
  Linkedin,
  Award,
  Briefcase,
  GraduationCap,
  Code,
  LayoutGrid,
} from 'lucide-react';

interface ResumeClientProps {
  initialData: any;
  defaultTemplate: string;
}

export default function ResumeClient({ initialData, defaultTemplate }: ResumeClientProps) {
  const [template, setTemplate] = useState<string>(defaultTemplate || 'modern');
  const { siteConfig, timeline, skills, projects, certificates } = initialData;

  // Extract contact info from siteConfig list or fall back
  const name = siteConfig.name || 'Ganesh Raut';
  const title = siteConfig.title || 'Full Stack & AI Developer';
  const email = siteConfig.email || 'contact@ganesharaut.in';
  const phone = siteConfig.phone || '+91 9876543210';
  const location = siteConfig.location || 'Pune, India';
  const github = siteConfig.github || 'https://github.com/ganesha-raut';
  const linkedin = siteConfig.linkedin || 'https://linkedin.com/in/ganesharaut';
  const bio = siteConfig.bio || 'High-performance Next.js developer, AI systems engineer, and workflow automation specialist.';

  // Separate timeline data
  const experienceList = timeline.filter((t: any) => t.type === 'work');
  const educationList = timeline.filter((t: any) => t.type === 'education');

  const printResume = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-10 print:py-0 print:bg-white print:text-black">
      {/* Dynamic print style injection */}
      <style jsx global>{`
        @media print {
          html, body {
            background-color: #ffffff !important;
            color: #000000 !important;
          }
          .no-print {
            display: none !important;
          }
          .print-container {
            width: 100% !important;
            max-width: 100% !important;
            padding: 0 !important;
            margin: 0 !important;
            box-shadow: none !important;
            background: transparent !important;
          }
          .print-border {
            border-color: #e5e7eb !important;
          }
          .print-text-dark {
            color: #111827 !important;
          }
          .print-text-muted {
            color: #4b5563 !important;
          }
          .print-badge {
            border: 1px solid #d1d5db !important;
            background-color: #f3f4f6 !important;
            color: #1f2937 !important;
          }
          .page-break-avoid {
            page-break-inside: avoid !important;
          }
        }
      `}</style>

      {/* Floating Control Panel */}
      <div className="no-print max-w-4xl mx-auto mb-8 px-4">
        <div className="glass-card rounded-2xl p-4 border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/60 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <Link href="/#about">
              <Button variant="outline" size="sm" className="rounded-xl border-white/10 bg-white/5 text-slate-300 hover:bg-white/10">
                <ArrowLeft className="size-4 mr-2" /> Back
              </Button>
            </Link>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Sparkles className="size-4 text-violet-400" /> Resume Auto-Generator
              </h2>
              <p className="text-[10px] text-slate-400">Generated dynamically from admin settings</p>
            </div>
          </div>

          {/* Template Selectors */}
          <div className="flex items-center gap-1.5 bg-slate-950/60 p-1 rounded-xl border border-white/5 self-start md:self-auto">
            <button
              onClick={() => setTemplate('minimalist')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                template === 'minimalist'
                  ? 'bg-white text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Minimalist
            </button>
            <button
              onClick={() => setTemplate('modern')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                template === 'modern'
                  ? 'bg-white text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Modern Tech
            </button>
            <button
              onClick={() => setTemplate('creative')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                template === 'creative'
                  ? 'bg-white text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Creative
            </button>
          </div>

          <Button
            onClick={printResume}
            className="rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-white hover:opacity-95 shadow-md shadow-violet-500/10 h-10 px-4 self-stretch md:self-auto"
          >
            <Printer className="size-4 mr-2" /> Print / Save PDF
          </Button>
        </div>
      </div>

      {/* Main Resume Box */}
      <main className="print-container max-w-4xl mx-auto px-4">
        
        {/* ========================================================
            TEMPLATE: MINIMALIST
           ======================================================== */}
        {template === 'minimalist' && (
          <div className="bg-white text-slate-900 border border-slate-200 shadow-xl p-8 md:p-12 font-serif rounded-lg print:border-none print:shadow-none print:p-0">
            {/* Header */}
            <div className="border-b-2 border-slate-900 pb-6 text-center space-y-2">
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-950">{name}</h1>
              <p className="text-sm uppercase tracking-widest font-sans text-slate-600 font-bold">{title}</p>
              
              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-sans text-slate-600 mt-3">
                <span className="flex items-center gap-1"><Mail className="size-3" /> {email}</span>
                <span>•</span>
                <span className="flex items-center gap-1"><Phone className="size-3" /> {phone}</span>
                <span>•</span>
                <span className="flex items-center gap-1"><MapPin className="size-3" /> {location}</span>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] font-sans text-slate-500 mt-1">
                <span>GitHub: github.com/ganesha-raut</span>
                <span>•</span>
                <span>LinkedIn: linkedin.com/in/ganesharaut</span>
              </div>
            </div>

            {/* Profile Summary */}
            <div className="py-6 border-b border-slate-200">
              <h2 className="text-sm font-sans font-extrabold uppercase tracking-wider text-slate-950 mb-3">Professional Summary</h2>
              <p className="text-sm leading-relaxed text-slate-700">{bio}</p>
            </div>

            {/* Experience */}
            {experienceList.length > 0 && (
              <div className="py-6 border-b border-slate-200 page-break-avoid">
                <h2 className="text-sm font-sans font-extrabold uppercase tracking-wider text-slate-950 mb-4">Professional Experience</h2>
                <div className="space-y-6">
                  {experienceList.map((job: any) => (
                    <div key={job.id} className="space-y-1.5">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="text-sm font-bold text-slate-950">{job.role}</h3>
                          <p className="text-xs font-sans text-slate-600">{job.company}</p>
                        </div>
                        <span className="text-xs font-sans text-slate-500 font-medium shrink-0">{job.duration}</span>
                      </div>
                      <p className="text-xs leading-relaxed text-slate-600">{job.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Two Column Section for skills, project, certification */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-6">
              
              {/* Left Column: Skills & Education */}
              <div className="space-y-6">
                <div>
                  <h2 className="text-sm font-sans font-extrabold uppercase tracking-wider text-slate-950 mb-3">Technical Skills</h2>
                  <div className="space-y-2 text-xs text-slate-700">
                    {skills.slice(0, 8).map((skill: any) => (
                      <div key={skill.id} className="flex gap-2">
                        <span className="font-semibold text-slate-950 shrink-0">{skill.name}:</span>
                        <span className="text-slate-600">{skill.level || 'Experienced'}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {educationList.length > 0 && (
                  <div className="page-break-avoid">
                    <h2 className="text-sm font-sans font-extrabold uppercase tracking-wider text-slate-950 mb-3">Education</h2>
                    <div className="space-y-4">
                      {educationList.map((edu: any) => (
                        <div key={edu.id} className="space-y-0.5">
                          <div className="flex items-start justify-between gap-4">
                            <h3 className="text-xs font-bold text-slate-950">{edu.company}</h3>
                            <span className="text-[10px] font-sans text-slate-500 shrink-0">{edu.duration}</span>
                          </div>
                          <p className="text-[11px] font-sans text-slate-600">{edu.role}</p>
                          <p className="text-[10px] text-slate-500">{edu.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Projects & Certifications */}
              <div className="space-y-6">
                {projects.length > 0 && (
                  <div className="page-break-avoid">
                    <h2 className="text-sm font-sans font-extrabold uppercase tracking-wider text-slate-950 mb-3">Key Projects</h2>
                    <div className="space-y-4">
                      {projects.slice(0, 3).map((proj: any) => (
                        <div key={proj.id} className="space-y-0.5">
                          <h3 className="text-xs font-bold text-slate-950">{proj.title}</h3>
                          <p className="text-[11px] leading-normal text-slate-600">{proj.description}</p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {proj.techStack?.slice(0, 4).map((tech: string) => (
                              <span key={tech} className="text-[9px] font-sans border border-slate-200 px-1.5 py-0.25 rounded text-slate-500 bg-slate-50">
                                {tech}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {certificates.length > 0 && (
                  <div className="page-break-avoid">
                    <h2 className="text-sm font-sans font-extrabold uppercase tracking-wider text-slate-950 mb-3">Certifications</h2>
                    <div className="space-y-2 text-xs">
                      {certificates.slice(0, 4).map((cert: any) => (
                        <div key={cert.id} className="flex justify-between items-start gap-4">
                          <span className="text-slate-700">{cert.title}</span>
                          <span className="text-slate-500 font-sans text-[10px] shrink-0">{cert.organization}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

        {/* ========================================================
            TEMPLATE: MODERN TECH
           ======================================================== */}
        {template === 'modern' && (
          <div className="bg-slate-900 border border-slate-800 shadow-2xl p-6 md:p-10 rounded-2xl print:border-none print:shadow-none print:p-0 print:bg-white print:text-black">
            
            {/* Header Layout */}
            <div className="flex flex-col md:flex-row justify-between items-start border-b border-slate-800 pb-6 mb-6 gap-6 print:border-slate-200">
              <div className="space-y-1">
                <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight print:text-black">{name}</h1>
                <p className="text-sm font-semibold text-violet-400 print:text-violet-600 tracking-wide uppercase">{title}</p>
                <p className="text-xs text-slate-400 leading-relaxed max-w-xl mt-3 print:text-slate-600">{bio}</p>
              </div>

              {/* Contact Grid */}
              <div className="grid grid-cols-1 gap-2 text-xs text-slate-300 w-full md:w-auto shrink-0 bg-slate-950/40 p-4 rounded-xl border border-white/5 print:bg-slate-50 print:border-slate-200 print:text-black">
                <span className="flex items-center gap-2"><Mail className="size-3.5 text-violet-400 print:text-violet-600" /> {email}</span>
                <span className="flex items-center gap-2"><Phone className="size-3.5 text-violet-400 print:text-violet-600" /> {phone}</span>
                <span className="flex items-center gap-2"><MapPin className="size-3.5 text-violet-400 print:text-violet-600" /> {location}</span>
                <span className="flex items-center gap-2"><Globe className="size-3.5 text-violet-400 print:text-violet-600" /> ganesharaut.in</span>
              </div>
            </div>

            {/* Split Sections */}
            <div className="grid grid-cols-1 md:grid-cols-[1.2fr_2fr] gap-8">
              
              {/* Left Column (Details, Skills, Certificates) */}
              <div className="space-y-6">
                
                {/* Tech Stack */}
                <div className="space-y-3">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-1.5 flex items-center gap-1.5 print:text-black print:border-slate-200">
                    <Code className="size-4 text-violet-400 print:text-violet-600" /> Core Skills
                  </h2>
                  <div className="flex flex-wrap gap-1.5">
                    {skills.map((skill: any) => (
                      <span key={skill.id} className="text-[10px] font-semibold bg-slate-800 border border-slate-700/60 text-slate-200 px-2 py-0.5 rounded-lg print:border-slate-300 print:bg-slate-100 print:text-slate-800">
                        {skill.name}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Certificates */}
                {certificates.length > 0 && (
                  <div className="space-y-3 page-break-avoid">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-1.5 flex items-center gap-1.5 print:text-black print:border-slate-200">
                      <Award className="size-4 text-violet-400 print:text-violet-600" /> Certifications
                    </h2>
                    <div className="space-y-2.5">
                      {certificates.slice(0, 4).map((cert: any) => (
                        <div key={cert.id} className="text-xs">
                          <div className="font-bold text-slate-200 print:text-black">{cert.title}</div>
                          <div className="text-[10px] text-slate-500">{cert.organization}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Education */}
                {educationList.length > 0 && (
                  <div className="space-y-3 page-break-avoid">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-1.5 flex items-center gap-1.5 print:text-black print:border-slate-200">
                      <GraduationCap className="size-4 text-violet-400 print:text-violet-600" /> Education
                    </h2>
                    <div className="space-y-3">
                      {educationList.map((edu: any) => (
                        <div key={edu.id} className="text-xs">
                          <div className="font-bold text-slate-200 print:text-black">{edu.company}</div>
                          <div className="text-[10px] text-slate-400 print:text-slate-600">{edu.role}</div>
                          <div className="text-[9px] text-slate-500">{edu.duration}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column (Work History & Projects) */}
              <div className="space-y-6">
                
                {/* Work Experience */}
                {experienceList.length > 0 && (
                  <div className="space-y-4">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-1.5 flex items-center gap-1.5 print:text-black print:border-slate-200">
                      <Briefcase className="size-4 text-violet-400 print:text-violet-600" /> Experience
                    </h2>
                    <div className="space-y-5">
                      {experienceList.map((job: any) => (
                        <div key={job.id} className="space-y-1 page-break-avoid">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                            <h3 className="text-sm font-bold text-slate-100 print:text-black">{job.role}</h3>
                            <span className="text-[10px] text-slate-500 font-medium">{job.duration}</span>
                          </div>
                          <p className="text-xs font-semibold text-violet-400/80 print:text-violet-600">{job.company}</p>
                          <p className="text-xs leading-relaxed text-slate-400 mt-1 print:text-slate-600">{job.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Key Projects */}
                {projects.length > 0 && (
                  <div className="space-y-4 page-break-avoid">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-1.5 flex items-center gap-1.5 print:text-black print:border-slate-200">
                      <LayoutGrid className="size-4 text-violet-400 print:text-violet-600" /> Projects
                    </h2>
                    <div className="grid grid-cols-1 gap-4">
                      {projects.slice(0, 3).map((proj: any) => (
                        <div key={proj.id} className="p-3 bg-slate-950/30 rounded-xl border border-slate-800/60 print:bg-transparent print:border-slate-200 print:p-0 print:border-0 space-y-1">
                          <h3 className="text-xs font-bold text-slate-200 print:text-black">{proj.title}</h3>
                          <p className="text-[11px] leading-normal text-slate-400 print:text-slate-600">{proj.description}</p>
                          <div className="flex flex-wrap gap-1 pt-1.5">
                            {proj.techStack?.slice(0, 5).map((tech: string) => (
                              <span key={tech} className="text-[8px] font-bold bg-slate-800 border border-slate-700/40 text-slate-400 px-1.5 py-0.25 rounded-md print:bg-slate-100 print:border-slate-200 print:text-slate-700">
                                {tech}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>
            </div>
          </div>
        )}

        {/* ========================================================
            TEMPLATE: CREATIVE
           ======================================================== */}
        {template === 'creative' && (
          <div className="bg-slate-950 border border-white/5 shadow-2xl rounded-3xl overflow-hidden print:border-none print:shadow-none print:rounded-none print:bg-white print:text-black">
            
            {/* Header banner */}
            <div className="bg-gradient-to-r from-violet-800 to-indigo-900 px-8 py-10 text-white relative overflow-hidden print:from-slate-100 print:to-slate-200 print:text-black print:border-b print:border-slate-300">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-3xl -z-10" />
              
              <div className="space-y-2">
                <h1 className="text-3xl md:text-4xl font-black tracking-tight">{name}</h1>
                <p className="text-sm font-semibold uppercase tracking-widest text-cyan-300 print:text-violet-600">{title}</p>
                <div className="w-12 h-1 bg-cyan-400 rounded mt-2 print:bg-violet-600" />
              </div>

              {/* Grid contact */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs text-white/80 mt-6 pt-6 border-t border-white/10 print:border-slate-300 print:text-black">
                <div>
                  <div className="text-[10px] text-white/50 font-bold uppercase tracking-wider print:text-slate-500">Email</div>
                  <div>{email}</div>
                </div>
                <div>
                  <div className="text-[10px] text-white/50 font-bold uppercase tracking-wider print:text-slate-500">Phone</div>
                  <div>{phone}</div>
                </div>
                <div>
                  <div className="text-[10px] text-white/50 font-bold uppercase tracking-wider print:text-slate-500">Location</div>
                  <div>{location}</div>
                </div>
                <div>
                  <div className="text-[10px] text-white/50 font-bold uppercase tracking-wider print:text-slate-500">Website</div>
                  <div>ganesharaut.in</div>
                </div>
              </div>
            </div>

            {/* Layout body */}
            <div className="p-6 md:p-8 space-y-8 print:p-0 print:pt-6">
              
              {/* Profile summary */}
              <div className="space-y-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-cyan-400 print:text-violet-600">Bio Description</h2>
                <p className="text-slate-300 text-xs leading-relaxed max-w-3xl print:text-slate-700">{bio}</p>
              </div>

              {/* Work History timeline representation */}
              {experienceList.length > 0 && (
                <div className="space-y-4">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-cyan-400 print:text-violet-600">Professional Experience</h2>
                  <div className="border-l-2 border-slate-800 space-y-6 pl-4 ml-2 print:border-slate-200">
                    {experienceList.map((job: any) => (
                      <div key={job.id} className="relative space-y-1 page-break-avoid">
                        {/* Timeline dot */}
                        <div className="absolute -left-[23px] top-1.5 w-2 h-2 rounded-full bg-cyan-400 border border-slate-950 print:border-white print:bg-violet-600" />
                        
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <h3 className="text-xs font-bold text-white print:text-black">{job.role}</h3>
                          <span className="text-[9px] bg-slate-900 border border-slate-800 text-slate-400 px-2 py-0.5 rounded-full print:bg-slate-50 print:border-slate-200 print:text-slate-600 shrink-0 w-fit">{job.duration}</span>
                        </div>
                        <p className="text-[11px] font-semibold text-violet-400 print:text-violet-600">{job.company}</p>
                        <p className="text-[11px] leading-relaxed text-slate-400 print:text-slate-600">{job.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Side by side columns */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
                
                {/* Left Column: Skills & Education */}
                <div className="space-y-6">
                  <div className="space-y-3">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-cyan-400 print:text-violet-600">Skills Matrix</h2>
                    <div className="flex flex-wrap gap-1.5">
                      {skills.map((skill: any) => (
                        <span key={skill.id} className="text-[10px] bg-gradient-to-r from-violet-950 to-indigo-950 border border-violet-900/40 text-violet-200 px-2.5 py-1 rounded-lg print:from-slate-50 print:to-slate-100 print:border-slate-200 print:text-slate-800">
                          {skill.name}
                        </span>
                      ))}
                    </div>
                  </div>

                  {educationList.length > 0 && (
                    <div className="space-y-3 page-break-avoid">
                      <h2 className="text-xs font-bold uppercase tracking-wider text-cyan-400 print:text-violet-600">Education</h2>
                      <div className="space-y-4">
                        {educationList.map((edu: any) => (
                          <div key={edu.id} className="space-y-0.5">
                            <h3 className="text-xs font-bold text-white print:text-black">{edu.company}</h3>
                            <div className="text-[10px] text-slate-400 print:text-slate-600">{edu.role}</div>
                            <div className="text-[9px] text-slate-500">{edu.duration}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Column: Key Projects & Certs */}
                <div className="space-y-6">
                  {projects.length > 0 && (
                    <div className="space-y-3 page-break-avoid">
                      <h2 className="text-xs font-bold uppercase tracking-wider text-cyan-400 print:text-violet-600">Core Case Studies</h2>
                      <div className="space-y-4">
                        {projects.slice(0, 3).map((proj: any) => (
                          <div key={proj.id} className="space-y-1">
                            <h3 className="text-xs font-bold text-slate-200 print:text-black">{proj.title}</h3>
                            <p className="text-[11px] text-slate-400 print:text-slate-600 leading-normal">{proj.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {certificates.length > 0 && (
                    <div className="space-y-3 page-break-avoid">
                      <h2 className="text-xs font-bold uppercase tracking-wider text-cyan-400 print:text-violet-600">Certifications</h2>
                      <div className="grid grid-cols-1 gap-2">
                        {certificates.slice(0, 4).map((cert: any) => (
                          <div key={cert.id} className="text-xs flex justify-between items-start gap-4">
                            <span className="text-slate-300 print:text-slate-800">{cert.title}</span>
                            <span className="text-slate-500 text-[10px] font-sans shrink-0">{cert.organization}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

              </div>

            </div>
          </div>
        )}
      </main>
    </div>
  );
}
