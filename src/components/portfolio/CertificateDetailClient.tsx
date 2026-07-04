'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Award,
  Calendar,
  CheckCircle2,
  ShieldCheck,
  ArrowLeft,
  ZoomIn,
  X,
  Check,
  ChevronUp,
  ChevronDown,
  ExternalLink,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';

interface Certificate {
  id: string;
  title: string;
  organization: string;
  image: string | null;
  issueDate: string | null;
  verifyUrl: string | null;
  skills: string | null;
  slug: string;
}

interface CertificateDetailClientProps {
  cert: Certificate;
}

const CERTIFICATE_DETAILS: Record<
  string,
  {
    description: string;
    skillsLearned: string[];
    technologies: string[];
    relatedProject?: { title: string; slug: string };
    faqs: { question: string; answer: string }[];
  }
> = {
  'aws-solutions-architect': {
    description: "The AWS Certified Solutions Architect credential validates technical expertise in designing and deploying secure, robust, and cost-effective applications on Amazon Web Services. Key areas covered include virtualization, cloud storage, VPC networking configurations, data security protocols, Identity and Access Management (IAM), high availability systems design, and auto-scaling.",
    skillsLearned: [
      "Designing resilient, high-performance architectures.",
      "Configuring secure cloud networking and subnets (VPC).",
      "Selecting cost-effective data storage and compute solutions.",
      "Implementing Identity & Access Management (IAM) security policies.",
      "Developing disaster recovery and data backup plans."
    ],
    technologies: ["AWS EC2", "AWS S3", "AWS RDS", "AWS VPC", "AWS Route 53", "AWS IAM", "AWS Lambda", "Docker"],
    relatedProject: { title: "E-Commerce Dashboard", slug: "ecommerce-dashboard" },
    faqs: [
      {
        question: "What does the AWS Certified Solutions Architect Associate validate?",
        answer: "It validates your ability to define a solution using cloud design principles based on customer requirements and provide implementation guidance based on best practices throughout the life cycle of the project."
      },
      {
        question: "Why is cloud architecture critical for web applications?",
        answer: "Cloud architecture ensures that websites can automatically scale horizontal instances during traffic spikes, protect sensitive user data via secure firewalls, and distribute assets globally using Content Delivery Networks (CDNs) for minimal latency."
      }
    ]
  },
  'tensorflow-developer': {
    description: "The TensorFlow Developer Certificate is a foundational credential validating practical experience in utilizing TensorFlow to build, train, and deploy machine learning and deep learning models. It tests core proficiency in neural networks, convolutional neural networks (CNNs) for computer vision, recurrent neural networks (RNNs) for natural language processing, and time-series forecasting algorithms.",
    skillsLearned: [
      "Building and training deep neural networks with Keras.",
      "Implementing image classification using Convolutional Neural Networks.",
      "Text processing and tokenization for Natural Language Processing (NLP).",
      "Configuring recurrent networks (LSTM) for sequence modeling.",
      "Fine-tuning models to prevent overfitting and improve validation metrics."
    ],
    technologies: ["Python", "TensorFlow", "Keras", "NumPy", "Pandas", "Scikit-Learn", "Jupyter Notebooks"],
    relatedProject: { title: "ML Model Trainer", slug: "ml-trainer" },
    faqs: [
      {
        question: "What skills are validated by the TensorFlow Developer Certificate?",
        answer: "This certificate validates your understanding of machine learning principles, neural network architectures, computer vision applications, and NLP techniques using TensorFlow."
      },
      {
        question: "How is TensorFlow integrated into full-stack applications?",
        answer: "Models trained in TensorFlow/Python are serialized and exposed via REST APIs (e.g. using FastAPI or Flask) which React/Next.js frontend applications query to provide smart suggestions, search, and classification."
      }
    ]
  },
  'meta-frontend-developer': {
    description: "Issued by Meta, this professional certificate validates core software engineering competencies in building responsive and interactive user interfaces. It covers advanced React architecture, state management hooks, CSS styling systems, component life cycles, package compilation, version control, and unit testing frameworks.",
    skillsLearned: [
      "Structuring complex single-page apps using React hooks and state.",
      "Creating highly responsive, mobile-first designs with modern CSS layouts.",
      "Writing automated frontend unit tests with Jest and React Testing Library.",
      "Integrating RESTful APIs and parsing data payloads securely.",
      "Collaborating on codebases using Git version control."
    ],
    technologies: ["React", "HTML5", "CSS3", "JavaScript", "Jest", "Git", "Figma", "Tailwind CSS"],
    relatedProject: { title: "Portfolio Generator", slug: "portfolio-gen" },
    faqs: [
      {
        question: "What is the Meta Frontend Developer certificate?",
        answer: "It is an intensive program created by Meta engineers to validate production-ready frontend capabilities, focusing on JavaScript, CSS frameworks, React, and deployment pipelines."
      },
      {
        question: "Why is React standard for modern SaaS interfaces?",
        answer: "React's component-driven architecture allows developers to build reusable UI elements, optimize client-side state transitions, and deliver fast, fluid app-like experiences."
      }
    ]
  },
  'python-for-data-science': {
    description: "This certification issued by IBM validates skills in scientific computing, data manipulation, statistical analysis, and basic machine learning model training in Python. It covers tabular data manipulation with Pandas, numerical computing with NumPy, and data visualizations.",
    skillsLearned: [
      "Writing clean, object-oriented script code in Python.",
      "Cleaning, filtering, and normalizing complex datasets with Pandas.",
      "Plotting and rendering scientific data using Matplotlib and Seaborn.",
      "Performing linear and logistic regression calculations.",
      "Interfacing with SQL databases and parsing XML/JSON API outputs."
    ],
    technologies: ["Python", "Pandas", "NumPy", "Matplotlib", "Seaborn", "Scikit-Learn", "SQL"],
    relatedProject: { title: "ML Model Trainer", slug: "ml-trainer" },
    faqs: [
      {
        question: "Why is Python the industry standard for data science?",
        answer: "Python has a vast ecosystem of optimized scientific packages (like NumPy and Pandas) and is highly readable, making data manipulation, model fine-tuning, and scripting fast and efficient."
      }
    ]
  },
  'full-stack-open': {
    description: "The prestigious Full Stack Open certificate from the University of Helsinki. This course validates advanced expertise in modern JavaScript-based web development, covering single-page React interfaces, Redux state stores, Node.js REST APIs, MongoDB, GraphQL queries, TypeScript, and containerized Docker deployments.",
    skillsLearned: [
      "Developing secure and scalable RESTful APIs with Express.",
      "Configuring document storage databases and writing transactional queries in MongoDB.",
      "Implementing type safety across both frontend and backend using TypeScript.",
      "Creating GraphQL schemas, queries, and mutations.",
      "Deploying secure authorization structures with JWT tokens."
    ],
    technologies: ["React", "Node.js", "Express", "MongoDB", "GraphQL", "TypeScript", "Docker", "Jest", "Redux"],
    relatedProject: { title: "DevCollab Code Editor", slug: "devcollab" },
    faqs: [
      {
        question: "What is the Full Stack Open program?",
        answer: "It is an intensive engineering curriculum run by the University of Helsinki that tests advanced concepts in web development, emphasizing test-driven development, type safety, and microservices."
      }
    ]
  },
  'docker-certified-associate': {
    description: "Validates technical skills in container orchestration, registry configuration, image creation, storage networking, and cluster security using Docker Swarm and Kubernetes.",
    skillsLearned: [
      "Containerizing monolithic codebases and managing application layers.",
      "Configuring multi-container setups using Docker Compose.",
      "Structuring isolated Docker virtual networks and bridging ports safely.",
      "Creating stateless images and optimizing layer caching to speed up builds.",
      "Enforcing storage volume mounts for data persistence."
    ],
    technologies: ["Docker", "Docker Compose", "Kubernetes", "Linux", "AWS", "Bash Scripting"],
    relatedProject: { title: "Smart Home IoT Hub", slug: "iot-hub" },
    faqs: [
      {
        question: "Why is containerization critical for modern applications?",
        answer: "Containerization isolates applications and their dependencies, guaranteeing identical behavior across development, testing, and production environments, while speeding up horizontal scaling."
      }
    ]
  }
};

export default function CertificateDetailClient({ cert }: CertificateDetailClientProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const skillsList = cert.skills
    ? cert.skills.split(',').map((s) => s.trim()).filter(Boolean)
    : [];

  const details = CERTIFICATE_DETAILS[cert.slug] || {
    description: `Verified credential for ${cert.title} issued by ${cert.organization}. This certification confirms competency in core engineering and technical disciplines.`,
    skillsLearned: [
      "Hands-on implementation of core technical principles.",
      "Applying industry best practices to development pipelines.",
      "Solving complex technical problems within the framework's domain."
    ],
    technologies: skillsList.slice(0, 4),
    faqs: [
      {
        question: `What is the significance of the ${cert.title} certification?`,
        answer: `Earning the ${cert.title} from ${cert.organization} verifies foundational industry expertise and structural knowledge of key framework methodologies.`
      }
    ]
  };

  const stagger = (delay = 0) => ({
    initial: { opacity: 0, y: 15 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.4, delay }
  });

  return (
    <div className="space-y-10">
      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-8 items-start mt-4">
        
        {/* Certificate Image Frame */}
        <div 
          onClick={() => cert.image && setLightboxOpen(true)}
          className="glass-card rounded-2xl overflow-hidden border border-border/60 p-4 relative group bg-muted/5 shadow-2xl transition-all duration-500 hover:border-violet-500/30 cursor-zoom-in"
        >
          {cert.image ? (
            <div className="relative overflow-hidden rounded-xl aspect-[1.414/1] w-full">
              <Image 
                src={cert.image} 
                alt={cert.title} 
                fill
                className="object-contain rounded-xl border border-border/50 group-hover:scale-[1.02] transition-transform duration-500" 
                sizes="(max-width: 768px) 100vw, 50vw"
                priority
              />
              
              {/* Zoom hint overlay */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center z-10">
                <div className="bg-black/50 backdrop-blur-sm rounded-full p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <ZoomIn className="size-6 text-white" />
                </div>
              </div>
            </div>
          ) : (
            <div className="aspect-video w-full flex flex-col items-center justify-center bg-violet-950/20 text-violet-400 rounded-xl">
              <Award className="size-16 animate-pulse" />
              <span className="text-xs font-semibold mt-2">Credential Media Coming Soon</span>
            </div>
          )}
        </div>

        {/* Certificate Metadata and Verify Button */}
        <div className="space-y-6">
          <div className="glass-card rounded-2xl p-6 md:p-8 border border-border bg-gradient-to-br from-violet-950/10 via-background to-cyan-950/5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/5 rounded-full blur-2xl -z-10" />
            
            <div className="flex items-center gap-2 text-emerald-400 font-semibold mb-4 text-sm bg-emerald-500/5 border border-emerald-500/10 px-3 py-1.5 rounded-full w-fit">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <ShieldCheck className="size-4.5 shrink-0" />
              Verified Active Credential
            </div>

            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight gradient-text mb-4">
              {cert.title}
            </h1>

            <div className="flex flex-col gap-4 my-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-3.5 p-3 rounded-xl bg-muted/30 border border-border/40">
                <div className="w-10 h-10 rounded-lg bg-violet-500/10 text-violet-400 flex items-center justify-center font-bold text-lg">
                  🏅
                </div>
                <div>
                  <div className="text-xs text-muted-foreground/60 font-semibold">Issuing Organization</div>
                  <div className="text-foreground font-bold">{cert.organization}</div>
                </div>
              </div>

              <div className="flex items-center gap-3.5 p-3 rounded-xl bg-muted/30 border border-border/40">
                <div className="w-10 h-10 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
                  <Calendar className="size-5" />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground/60 font-semibold">Issue Date</div>
                  <div className="text-foreground font-bold">{cert.issueDate || 'Verified'}</div>
                </div>
              </div>
            </div>

            {cert.verifyUrl && (
              <Button asChild className="w-full gap-2 bg-gradient-to-r from-violet-600 to-cyan-500 text-white border-0 hover:shadow-lg hover:shadow-violet-500/25 h-11 rounded-xl transition-all group">
                <a href={cert.verifyUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center">
                  Verify Credential Online
                  <ArrowLeft className="w-4 h-4 rotate-180 transition-transform group-hover:translate-x-1" />
                </a>
              </Button>
            )}
          </div>

          {/* Validated Skills card */}
          {skillsList.length > 0 && (
            <div className="glass-card rounded-2xl p-6 border border-border bg-card/30">
              <h3 className="text-sm font-bold text-foreground mb-4 flex items-center gap-2">
                <CheckCircle2 className="size-4.5 text-emerald-400" />
                Validated Technical Skills
              </h3>
              <div className="flex flex-wrap gap-2">
                {skillsList.map((skill) => (
                  <Badge key={skill} variant="secondary" className="bg-violet-500/10 hover:bg-violet-500/25 text-violet-300 border border-violet-500/20 px-3 py-1 rounded-lg transition-colors">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Expanded Sections: Details, Tech, Project, FAQ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4">
        {/* Left Column: Description & FAQs */}
        <div className="lg:col-span-7 space-y-8">
          {/* Detailed Description */}
          <motion.div {...stagger(0)} className="glass-card rounded-2xl p-6 md:p-8 border border-border/80 bg-card/10">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Sparkles className="size-5 text-violet-400" />
              About this Certification
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-line">
              {details.description}
            </p>
          </motion.div>

          {/* Skills Learned */}
          <motion.div {...stagger(0.1)} className="glass-card rounded-2xl p-6 md:p-8 border border-border/80 bg-card/10">
            <h2 className="text-xl font-bold text-white mb-5 flex items-center gap-2">
              <Check className="size-5 text-emerald-400" />
              Skills Learned &amp; Core Competencies
            </h2>
            <ul className="space-y-3.5">
              {details.skillsLearned.map((skill, index) => (
                <li key={index} className="flex gap-3 text-sm text-slate-300 leading-relaxed">
                  <CheckCircle2 className="size-4.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{skill}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* FAQ Accordion */}
          {details.faqs && details.faqs.length > 0 && (
            <motion.div {...stagger(0.2)} className="glass-card rounded-2xl p-6 md:p-8 border border-border/80 bg-card/10">
              <h2 className="text-xl font-bold text-white mb-5">Frequently Asked Questions</h2>
              <div className="space-y-3">
                {details.faqs.map((faq, i) => (
                  <div key={i} className="rounded-xl border border-white/5 bg-slate-950/40 overflow-hidden">
                    <button
                      className="w-full flex items-center justify-between p-4 text-left text-sm font-medium text-white transition-colors hover:bg-white/2"
                      onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    >
                      <span>{faq.question}</span>
                      {openFaq === i ? (
                        <ChevronUp className="size-4 text-violet-400 shrink-0" />
                      ) : (
                        <ChevronDown className="size-4 text-slate-500 shrink-0" />
                      )}
                    </button>
                    <AnimatePresence>
                      {openFaq === i && (
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: 'auto' }}
                          exit={{ height: 0 }}
                          className="overflow-hidden"
                        >
                          <p className="px-4 pb-4 pt-1 text-xs text-slate-400 leading-relaxed whitespace-pre-line">
                            {faq.answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>

        {/* Right Column: Tech & Case Study */}
        <div className="lg:col-span-5 space-y-8">
          {/* Technologies Validated */}
          {details.technologies && details.technologies.length > 0 && (
            <motion.div {...stagger(0.1)} className="glass-card rounded-2xl p-6 md:p-8 border border-border/80 bg-card/10">
              <h3 className="text-base font-bold text-white mb-4">Core Technologies Validated</h3>
              <div className="flex flex-wrap gap-2.5">
                {details.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/5 bg-slate-900/60 text-xs font-semibold text-slate-300"
                  >
                    🚀 {tech}
                  </span>
                ))}
              </div>
            </motion.div>
          )}

          {/* Related Case Study */}
          {details.relatedProject && (
            <motion.div {...stagger(0.2)} className="glass-card rounded-2xl p-6 md:p-8 border border-border bg-gradient-to-br from-violet-900/10 to-transparent">
              <div className="flex items-center gap-2 mb-3 text-xs text-violet-400 font-bold uppercase tracking-wider">
                <BookOpen className="size-4" /> Related Project Study
              </div>
              <h3 className="text-lg font-bold text-white mb-2">{details.relatedProject.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed mb-5">
                Explore the real-world application of these validated skills. View the full stack architecture and code repository.
              </p>
              <Button asChild variant="outline" className="w-full gap-2 border-violet-500/25 bg-violet-500/5 text-violet-300 hover:bg-violet-500/10 hover:text-violet-200">
                <Link href={`/project/${details.relatedProject.slug}`}>
                  View Project Details
                  <ExternalLink className="size-3.5" />
                </Link>
              </Button>
            </motion.div>
          )}
        </div>
      </div>

      {/* Lightbox dialog for full screen view */}
      <AnimatePresence>
        {lightboxOpen && cert.image && (
          <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
            <DialogContent className="max-w-5xl p-0 bg-black/95 border-white/10 sm:max-w-[calc(100%-2rem)]" showCloseButton={false}>
              <DialogTitle className="sr-only">{cert.title} - Certificate Zoom</DialogTitle>
              <div className="relative">
                <button
                  onClick={() => setLightboxOpen(false)}
                  className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                  aria-label="Close certificate zoom"
                >
                  <X className="size-5" />
                </button>
                <div className="flex items-center justify-center p-4 min-h-[50vh] pt-14">
                  <div className="relative w-full h-[80vh]">
                    <Image
                      src={cert.image}
                      alt={cert.title}
                      fill
                      className="object-contain rounded-lg"
                      sizes="100vw"
                    />
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </AnimatePresence>
    </div>
  );
}
