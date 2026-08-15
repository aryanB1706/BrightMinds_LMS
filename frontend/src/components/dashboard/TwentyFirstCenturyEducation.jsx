import { useState } from 'react';

const SECTIONS = [
  {
    id: 'philosophy',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
      </svg>
    ),
    color: 'border-l-brand-teal',
    badgeColor: 'bg-teal-50 text-brand-teal border-teal-200',
    title: '"Resilient Minds, Respectful Voices" — Programme Philosophy',
    summary: 'The foundational philosophy behind Ascendia Global\'s flagship programme, designed to equip students with the emotional and social skills needed to thrive in the 21st century.',
    content: [
      {
        heading: 'Our Core Belief',
        text: 'Every child, regardless of their socioeconomic background, possesses innate potential. The "Resilient Minds, Respectful Voices" programme unlocks this potential by creating safe, structured environments where students learn to understand themselves, communicate effectively, and collaborate with others.',
      },
      {
        heading: 'Why This Matters',
        text: 'In underprivileged communities across India, students face unique challenges — from limited access to resources to social pressures that stifle creative expression. This programme bridges that gap by integrating life-skill development directly into the classroom experience, empowering students to become agents of their own growth.',
      },
      {
        heading: 'Programme Rationale',
        text: 'Traditional education systems often prioritise rote learning over holistic development. BRIGHTMINDS flips this paradigm. By measuring and nurturing 7 core skill areas — Communication, Collaboration, Critical Thinking, Creativity, Emotional Agility, Mindfulness, and Self-Learning Ability — we create a comprehensive framework for student development that goes beyond academics.',
      },
    ],
    videoEmbed: 'https://www.youtube.com/embed/pN34FNbOKXc',
    summaryCardLabel: 'Philosophy Overview Card',
  },
  {
    id: 'methodology',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
      </svg>
    ),
    color: 'border-l-brand-gold',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    title: 'Child-Centred & Project-Based Learning Methodology',
    summary: 'A pedagogical approach that places the student at the centre of the learning experience, using real-world projects to drive engagement and deeper understanding.',
    content: [
      {
        heading: 'What Is Child-Centred Learning?',
        text: 'Child-centred learning shifts the focus from the teacher as the sole authority to the student as an active participant in their own education. In this model, the teacher becomes a facilitator — guiding, questioning, and creating opportunities for discovery rather than simply delivering content.',
      },
      {
        heading: 'Project-Based Learning (PBL) in Action',
        text: 'Students work on meaningful projects that connect classroom learning to real-world challenges. For example, a group of students might design a community awareness campaign about water conservation, integrating communication, collaboration, and critical thinking skills in a single authentic task.',
      },
      {
        heading: 'Key PBL Principles',
        text: 'Projects are: (1) Student-driven with teacher guidance, (2) Centred on open-ended questions, (3) Collaborative in nature, (4) Connected to real-world contexts, (5) Presented to authentic audiences, and (6) Reflected upon critically. Each project typically spans 2-4 weeks and culminates in a presentation or exhibition.',
      },
    ],
    videoEmbed: 'https://www.youtube.com/embed/pN34FNbOKXc',
    summaryCardLabel: 'PBL Methodology Card',
  },
  {
    id: 'facilitation',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
    color: 'border-l-brand-navy',
    badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
    title: 'Inverted Classroom & Facilitation Process',
    summary: 'The flipped classroom model reimagines how classroom time is used — moving direct instruction outside the classroom and bringing active learning inside.',
    content: [
      {
        heading: 'The Flipped Classroom Model',
        text: 'In the inverted (flipped) classroom, students engage with instructional content at home or independently — through short videos, readings, or guided activities — and use classroom time for collaborative application, discussion, and hands-on projects. This maximises face-to-face interaction for meaningful learning experiences.',
      },
      {
        heading: 'The Teacher as Facilitator',
        text: 'Teachers in this model move from being "sage on the stage" to "guide on the side." Their role includes: (1) Curating and preparing pre-class content, (2) Designing in-class collaborative activities, (3) Providing real-time feedback and scaffolding, (4) Facilitating peer-to-peer learning, and (5) Assessing both process and product.',
      },
      {
        heading: 'Structured Facilitation Framework',
        text: 'Each session follows a 4-part structure: (1) Connect — a warm-up that links to prior knowledge, (2) Explore — guided discovery through activities or provocations, (3) Apply — hands-on project work in groups, and (4) Reflect — sharing, feedback, and self-assessment. This rhythm ensures consistent, high-quality facilitation across all grade levels.',
      },
    ],
    videoEmbed: 'https://www.youtube.com/embed/pN34FNbOKXc',
    summaryCardLabel: 'Facilitation Guide Card',
  },
  {
    id: 'model',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
      </svg>
    ),
    color: 'border-l-brand-teal',
    badgeColor: 'bg-teal-50 text-brand-teal border-teal-200',
    title: 'The 4Cs + 1S Model — Core Skill Framework',
    summary: 'The 4Cs + 1S framework — Communication, Collaboration, Critical Thinking, Creativity, and Self-Learning Ability — forms the backbone of the 35-indicator assessment rubric.',
    content: [
      {
        heading: 'Communication (C1)',
        text: 'The ability to express thoughts clearly, listen actively, use appropriate vocabulary, organise ideas logically, and demonstrate non-verbal communication awareness. Assessed through show-and-tell, debates, extempore, and storytelling activities.',
      },
      {
        heading: 'Collaboration (C2)',
        text: 'Working cooperatively in groups, respecting diverse perspectives, contributing equally to team tasks, resolving disagreements constructively, and supporting peers to achieve shared goals. Assessed through role plays, skits, and team-based projects.',
      },
      {
        heading: 'Critical Thinking (C3)',
        text: 'Analysing information objectively, identifying patterns and underlying assumptions, evaluating evidence, constructing logical arguments, and reflecting on alternative viewpoints. Assessed through puzzles, pattern recognition, sequencing tasks, and logic-based activities.',
      },
      {
        heading: 'Creativity (C4)',
        text: 'Generating original ideas, approaching problems from multiple perspectives, taking creative risks, elaborating on ideas for depth, and connecting unrelated concepts to form novel solutions. Assessed through story writing, crosswords, show-and-tell, and project work.',
      },
      {
        heading: 'Self-Learning Ability (S1)',
        text: 'Taking initiative to learn independently, setting personal learning goals, effectively using resources, persisting through challenges, and self-assessing progress. Assessed through task completion, independent research, initiative-based activities, and non-directed tasks.',
      },
    ],
    videoEmbed: null,
    summaryCardLabel: '4Cs+1S Framework Card',
  },
];

function SectionCard({ section, isOpen, onToggle }) {
  return (
    <div className={`bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden transition-all duration-300 ${section.color} border-l-4`}>
      <button onClick={onToggle} className="w-full text-left p-5 md:p-6 hover:bg-slate-50/50 transition-colors cursor-pointer">
        <div className="flex items-start gap-4">
          <div className={`p-2.5 rounded-xl shrink-0 ${section.badgeColor.replace('text-', 'text-').replace('border-', 'border-')}`}>
            {section.icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${section.badgeColor}`}>
                {section.id === 'philosophy' ? 'Philosophy' : section.id === 'methodology' ? 'Methodology' : section.id === 'facilitation' ? 'Pedagogy' : 'Framework'}
              </span>
            </div>
            <h3 className="font-heading font-extrabold text-sm md:text-base text-brand-navy pr-8">{section.title}</h3>
            <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">{section.summary}</p>
          </div>
          <div className={`shrink-0 mt-1 text-gray-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </button>

      {isOpen && (
        <div className="px-5 md:px-6 pb-6 border-t border-slate-100 pt-4 animate-in slide-in-from-top-2 duration-200">
          <div className="space-y-4">
            {section.content.map((item, idx) => (
              <div key={idx}>
                <h4 className="font-heading font-extrabold text-xs text-brand-navy uppercase tracking-wider mb-1.5">{item.heading}</h4>
                <p className="text-xs text-gray-600 leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3 pt-4 border-t border-slate-100">
            {section.videoEmbed && (
              <div className="w-full mb-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-2">Explainer Video</p>
                <div className="aspect-video rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                  <iframe
                    src={section.videoEmbed}
                    title={section.title}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </div>
            )}
            <button onClick={() => window.open(section.videoEmbed || '#', '_blank')} className="inline-flex items-center gap-1.5 bg-brand-navy hover:bg-brand-teal text-white font-extrabold text-[10px] px-3 py-2 rounded-xl transition-all cursor-pointer">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Download {section.summaryCardLabel}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function TwentyFirstCenturyEducation() {
  const [openSection, setOpenSection] = useState(null);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="border-b border-gray-100 pb-4">
        <h3 className="font-heading font-extrabold text-sm md:text-base text-[#1A7A6E] tracking-wider uppercase flex items-center gap-2">
          21st CENTURY EDUCATION
        </h3>
        <p className="text-xs text-gray-500 font-medium mt-1">
          Explore the philosophy, methodology, and framework behind Ascendia Global's "Resilient Minds, Respectful Voices" programme.
        </p>
      </div>

      <div className="bg-gradient-to-r from-brand-navy to-brand-teal rounded-3xl p-6 md:p-8 text-white shadow-md">
        <div className="flex items-center gap-2 mb-3">
          <div className="bg-white/95 px-2 py-1 rounded shadow-sm">
            <span className="font-heading font-extrabold text-sm text-brand-navy">BRIGHT<span className="text-brand-gold">MINDS</span></span>
          </div>
          <span className="text-xs text-gray-300">|</span>
          <span className="text-xs text-brand-gold font-semibold">Ascendia Global</span>
        </div>
        <h2 className="font-heading font-extrabold text-xl md:text-2xl leading-tight !text-white">
          Empowering Leaders, Elevating Organisations
        </h2>
        <p className="text-sm text-gray-200 mt-2 max-w-2xl leading-relaxed">
          BRIGHTMINDS brings the 4Cs + 1S framework to life through child-centred experiential learning,
          equipping students in underprivileged communities with the life skills they need to thrive.
        </p>
        <div className="flex flex-wrap gap-2 mt-4">
          {['Child-Centred', 'Project-Based', 'Flipped Classroom', '35 Indicators', '7 Skill Areas'].map((tag) => (
            <span key={tag} className="inline-block px-3 py-1 rounded-full text-[10px] font-bold bg-white/15 text-white border border-white/20">
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {SECTIONS.map((section) => (
          <SectionCard
            key={section.id}
            section={section}
            isOpen={openSection === section.id}
            onToggle={() => setOpenSection(openSection === section.id ? null : section.id)}
          />
        ))}
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5">
        <h3 className="font-heading font-extrabold text-sm text-brand-navy mb-3">Quick Reference: 35 Indicators × 7 Skill Areas</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-7 gap-2">
          {[
            { name: 'Communication', color: 'bg-teal-50 text-brand-teal border-teal-200' },
            { name: 'Collaboration', color: 'bg-blue-50 text-blue-700 border-blue-200' },
            { name: 'Critical Thinking', color: 'bg-amber-50 text-amber-700 border-amber-200' },
            { name: 'Creativity', color: 'bg-purple-50 text-purple-700 border-purple-200' },
            { name: 'Emotional Agility', color: 'bg-pink-50 text-pink-700 border-pink-200' },
            { name: 'Mindfulness', color: 'bg-green-50 text-green-700 border-green-200' },
            { name: 'Self-Learning', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
          ].map((skill) => (
            <div key={skill.name} className={`text-center p-3 rounded-xl border ${skill.color}`}>
              <span className="font-heading font-extrabold text-[10px] block leading-tight">{skill.name}</span>
              <span className="text-[9px] opacity-70 mt-1 block">5 indicators</span>
            </div>
          ))}
        </div>
        <p className="text-[10px] text-gray-400 mt-3 text-center">
          Each skill area assessed through 5 rubric indicators scored 1-10. Total possible score: 70.
        </p>
      </div>
    </div>
  );
}

export default TwentyFirstCenturyEducation;