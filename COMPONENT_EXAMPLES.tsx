/**
 * DEMO: Updated Components Using Individual Section Hooks
 * 
 * This file shows examples of how to update your components
 * to use the new real-time, no-cache individual section hooks.
 * 
 * Copy these patterns to your actual component files!
 */

// ═══════════════════════════════════════════════════════════════
// EXAMPLE 1: Hero Section
// ═══════════════════════════════════════════════════════════════

import { useHeroData } from '@/hooks/use-hero-data';

export function HeroSectionUpdated() {
  const { data, loading, error, refresh } = useHeroData();

  if (loading) return <div className="text-center p-8">Loading hero section...</div>;
  if (error) return <div className="text-center p-8 text-red-500">Error: {error}</div>;
  if (!data?.personalInfo) return null;

  return (
    <section className="py-20">
      <div className="container">
        <h1 className="text-4xl font-bold">{data.personalInfo.name}</h1>
        <p className="text-xl text-gray-600">{data.personalInfo.title}</p>
        
        {data.typingTexts && (
          <div className="mt-4 space-x-2">
            {data.typingTexts.map((text, i) => (
              <span key={i} className="badge">{text}</span>
            ))}
          </div>
        )}

        {data.stats && (
          <div className="grid grid-cols-4 gap-4 mt-8">
            {data.stats.map((stat, i) => (
              <div key={i} className="text-center">
                <div className="text-3xl font-bold">
                  {stat.value}
                  {stat.suffix}
                </div>
                <div className="text-sm text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        )}

        <button onClick={refresh} className="mt-4 px-4 py-2 bg-blue-500 text-white rounded">
          Refresh
        </button>
      </div>
    </section>
  );
}


// ═══════════════════════════════════════════════════════════════
// EXAMPLE 2: Projects Section
// ═══════════════════════════════════════════════════════════════

import { useProjectsData } from '@/hooks/use-projects-data';

export function ProjectsSectionUpdated() {
  const { data: projects, loading, error, refresh } = useProjectsData();

  if (loading) return <div className="text-center p-8">Loading projects...</div>;
  if (error) return <div className="text-center p-8 text-red-500">Error: {error}</div>;
  if (!projects?.length) return <div className="text-center p-8">No projects found</div>;

  return (
    <section className="py-20">
      <div className="container">
        <h2 className="text-3xl font-bold mb-8">Projects</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map(project => (
            <div key={project.id} className="card rounded-lg shadow-lg overflow-hidden">
              {project.image && (
                <img src={project.image} alt={project.title} className="w-full h-48 object-cover" />
              )}
              <div className="p-4">
                <h3 className="font-bold text-lg">{project.title}</h3>
                <p className="text-sm text-gray-600 mb-2">{project.description}</p>
                
                {project.techStack && (
                  <div className="flex gap-2 flex-wrap mb-3">
                    {project.techStack.map((tech, i) => (
                      <span key={i} className="badge badge-sm">{tech}</span>
                    ))}
                  </div>
                )}

                <div className="flex justify-between text-sm">
                  <span>👁️ {project.views} views</span>
                  <span>❤️ {project.likes} likes</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <button onClick={refresh} className="mt-8 px-4 py-2 bg-blue-500 text-white rounded">
          Refresh Projects
        </button>
      </div>
    </section>
  );
}


// ═══════════════════════════════════════════════════════════════
// EXAMPLE 3: Skills Section
// ═══════════════════════════════════════════════════════════════

import { useSkillsData } from '@/hooks/use-skills-data';

export function SkillsSectionUpdated() {
  const { data, loading, error, refresh } = useSkillsData();

  if (loading) return <div className="text-center p-8">Loading skills...</div>;
  if (error) return <div className="text-center p-8 text-red-500">Error: {error}</div>;
  if (!data?.skillCategories) return null;

  return (
    <section className="py-20">
      <div className="container">
        <h2 className="text-3xl font-bold mb-8">Skills & Expertise</h2>
        
        <div className="space-y-8">
          {Object.entries(data.skillCategories).map(([category, skills]) => (
            <div key={category} className="card p-6">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                {data.categoryIcons?.[category] || '💻'}
                {category}
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {skills.map(skill => (
                  <div key={skill.id} className="flex items-center gap-3">
                    <span className="text-2xl">{skill.icon}</span>
                    <div className="flex-1">
                      <div className="font-medium">{skill.name}</div>
                      <div className="bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-500 h-2 rounded-full" 
                          style={{ width: `${(skill.level / 5) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <button onClick={refresh} className="mt-8 px-4 py-2 bg-blue-500 text-white rounded">
          Refresh Skills
        </button>
      </div>
    </section>
  );
}


// ═══════════════════════════════════════════════════════════════
// EXAMPLE 4: Services Section
// ═══════════════════════════════════════════════════════════════

import { useServicesData } from '@/hooks/use-services-data';

export function ServicesSectionUpdated() {
  const { data: services, loading, error, refresh } = useServicesData();

  if (loading) return <div className="text-center p-8">Loading services...</div>;
  if (error) return <div className="text-center p-8 text-red-500">Error: {error}</div>;
  if (!services?.length) return null;

  return (
    <section className="py-20">
      <div className="container">
        <h2 className="text-3xl font-bold mb-8">Services</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map(service => (
            <div 
              key={service.id} 
              className={`card p-6 rounded-lg ${service.popular ? 'ring-2 ring-blue-500' : ''}`}
            >
              {service.popular && (
                <div className="mb-2 text-sm font-bold text-blue-500">POPULAR</div>
              )}
              <div className="text-4xl mb-3">{service.icon}</div>
              <h3 className="text-xl font-bold mb-2">{service.title}</h3>
              <p className="text-sm text-gray-600 mb-4">{service.description}</p>
              
              {service.features && (
                <ul className="space-y-2 mb-6 text-sm">
                  {service.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span>✓</span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              )}
              
              <div className="text-2xl font-bold text-blue-500">{service.price}</div>
            </div>
          ))}
        </div>

        <button onClick={refresh} className="mt-8 px-4 py-2 bg-blue-500 text-white rounded">
          Refresh Services
        </button>
      </div>
    </section>
  );
}


// ═══════════════════════════════════════════════════════════════
// EXAMPLE 5: About Section with Timeline
// ═══════════════════════════════════════════════════════════════

import { useAboutData } from '@/hooks/use-about-data';

export function AboutSectionUpdated() {
  const { data, loading, error, refresh } = useAboutData();

  if (loading) return <div className="text-center p-8">Loading about...</div>;
  if (error) return <div className="text-center p-8 text-red-500">Error: {error}</div>;

  return (
    <section className="py-20">
      <div className="container">
        <h2 className="text-3xl font-bold mb-8">About Me</h2>
        
        {data?.personalInfo && (
          <div className="mb-12">
            <h3 className="text-2xl font-bold mb-4">{data.personalInfo.name}</h3>
            <p className="text-gray-600 mb-4">{data.personalInfo.bio}</p>
            <p className="text-sm"><strong>Status:</strong> {data.personalInfo.status}</p>
          </div>
        )}

        {data?.timeline && (
          <div className="mb-12">
            <h3 className="text-2xl font-bold mb-6">Experience & Education</h3>
            <div className="space-y-6">
              {data.timeline.map((entry, i) => (
                <div key={entry.id} className="flex gap-4">
                  <div className="font-bold text-blue-500 min-w-20">{entry.year}</div>
                  <div>
                    <h4 className="font-bold">{entry.title}</h4>
                    <p className="text-gray-600">{entry.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {data?.aboutFunFacts && (
          <div className="mb-12">
            <h3 className="text-2xl font-bold mb-6">Fun Facts</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {data.aboutFunFacts.map((fact, i) => (
                <div key={i} className={`bg-gradient-to-br ${fact.color} text-white p-6 rounded-lg text-center`}>
                  <div className="text-3xl mb-2">{fact.icon}</div>
                  <div className="font-bold text-lg">{fact.label}</div>
                  <div className="text-sm opacity-90">{fact.description}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        <button onClick={refresh} className="px-4 py-2 bg-blue-500 text-white rounded">
          Refresh About
        </button>
      </div>
    </section>
  );
}


// ═══════════════════════════════════════════════════════════════
// EXAMPLE 6: Footer with Contact Info
// ═══════════════════════════════════════════════════════════════

import { useFooterData } from '@/hooks/use-footer-data';

export function FooterUpdated() {
  const { data, loading, error, refresh } = useFooterData();

  if (loading) return null;
  if (error) return <div className="text-center p-8 text-red-500">Error: {error}</div>;

  return (
    <footer className="bg-gray-900 text-white py-12">
      <div className="container">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* About */}
          <div>
            <h3 className="font-bold text-lg mb-2">{data?.personalInfo?.name}</h3>
            <p className="text-gray-400">{data?.personalInfo?.title}</p>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-bold mb-2">Contact</h4>
            <p className="text-gray-400">
              📧 {data?.contactInfo?.email}<br />
              📱 {data?.contactInfo?.phone}<br />
              📍 {data?.contactInfo?.location}
            </p>
          </div>

          {/* Social Links */}
          <div>
            <h4 className="font-bold mb-2">Follow</h4>
            <div className="flex gap-4">
              {data?.socialLinks?.map(link => (
                <a 
                  key={link.id} 
                  href={link.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="hover:text-blue-400 transition"
                  title={link.platform}
                >
                  {link.icon}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400 text-sm">
          <p>&copy; 2026 {data?.personalInfo?.name}. All rights reserved.</p>
          <button 
            onClick={refresh} 
            className="mt-2 text-xs hover:text-white transition"
          >
            Refresh Footer
          </button>
        </div>
      </div>
    </footer>
  );
}


// ═══════════════════════════════════════════════════════════════
// HOW TO USE IN YOUR ACTUAL COMPONENTS:
// ═══════════════════════════════════════════════════════════════

/*
1. Import the hook you need:
   import { useHeroData } from '@/hooks/use-hero-data';

2. Use it in your component:
   const { data, loading, error, refresh } = useHeroData();

3. Handle loading and error states:
   if (loading) return <LoadingSpinner />;
   if (error) return <ErrorMessage error={error} />;

4. Render the data:
   return <div>{data?.personalInfo?.name}</div>;

5. Add refresh button if needed:
   <button onClick={refresh}>Refresh</button>

That's it! The data will always be fresh from the database.
*/
