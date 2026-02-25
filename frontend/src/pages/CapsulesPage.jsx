"use client";
import React from 'react';
import { ShieldCheck, Share2, ExternalLink, Cpu, Database, Clock, Award } from 'lucide-react';

const SkillPortfolio = () => {
    // Expanded Mock Data across different sectors
    const capsules = [
        {
            id: 1,
            skill: "Python Programming",
            subSkill: "Web Scraping & Automation",
            category: "Tech > Software Dev",
            level: "Intermediate",
            outcome: "Built an automated price-tracker for e-commerce",
            date: "2024-02-10",
            duration: "45 mins",
            confidence: "92%",
            verifier: "AI System (Gemini 2.5)",
            hash: "0x27f9a...n2o1p",
            color: "from-blue-600/20 to-cyan-500/20"
        },
        {
            id: 2,
            skill: "UI/UX Design",
            subSkill: "High-Fidelity Prototyping",
            category: "Creative > Product Design",
            level: "Advanced",
            outcome: "Created a fully interactive mobile banking prototype with micro-animations.",
            date: "2024-03-15",
            duration: "120 mins",
            confidence: "95%",
            verifier: "Senior Designer + AI",
            hash: "0x88f2b...5o4p",
            color: "from-purple-600/20 to-pink-500/20"
        },
        {
            id: 3,
            skill: "Electrical Systems",
            subSkill: "Circuit Troubleshooting",
            category: "Trades > Construction",
            level: "Intermediate",
            outcome: "Diagnosed and repaired a faulty parallel circuit in a residential panel.",
            date: "2024-04-02",
            duration: "60 mins",
            confidence: "88%",
            verifier: "Master Electrician #4421",
            hash: "0x12a3b...o7p8q",
            color: "from-amber-600/20 to-orange-500/20"
        },
        {
            id: 4,
            skill: "Interpersonal Skills",
            subSkill: "Conflict De-escalation",
            category: "Soft Skills > Leadership",
            level: "Intermediate",
            outcome: "Resolved high-tension client simulation using active listening and empathy.",
            date: "2024-04-10",
            duration: "30 mins",
            confidence: "91%",
            verifier: "AI Sentiment Analyst",
            hash: "0x55k6l...z1a",
            color: "from-emerald-600/20 to-teal-500/20"
        }
    ];

    return (
        <div className="min-h-screen bg-slate-950 p-6 md:p-12 font-sans text-slate-200">
            {/* Page Header */}
            <div className="max-w-7xl mx-auto mb-12">
                <h2 className="text-3xl font-black text-white flex items-center gap-3">
                    <Award className="text-cyan-400 w-8 h-8" />
                    Your Skill Vault
                </h2>
                <p className="text-slate-400 mt-2">Digital proof of your micro-mastery, locked on the blockchain.</p>
            </div>

            {/* Grid Layout */}
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                {capsules.map((capsule) => (
                    <div 
                        key={capsule.id} 
                        className="group relative bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden backdrop-blur-xl shadow-xl hover:border-slate-600 transition-all duration-300"
                    >
                        {/* Holographic Header Area */}
                        <div className={`h-28 bg-gradient-to-br ${capsule.color} flex items-center justify-between px-6 border-b border-slate-800/50`}>
                            <div>
                                <span className="text-[10px] font-bold tracking-widest text-white/60 uppercase">Skill Capsule</span>
                                <h3 className="text-xl font-black text-white group-hover:text-cyan-300 transition-colors">{capsule.skill}</h3>
                            </div>
                            <div className="bg-white/10 p-2.5 rounded-xl border border-white/10">
                                <Cpu className="text-white w-6 h-6" />
                            </div>
                        </div>

                        {/* Core Details */}
                        <div className="p-6 space-y-5">
                            {/* Sub-Skill & Level */}
                            <div className="flex justify-between items-center bg-slate-950/50 p-3 rounded-xl border border-slate-800">
                                <div>
                                    <p className="text-[10px] text-slate-500 uppercase font-bold">Sub-Skill</p>
                                    <p className="text-sm font-semibold text-slate-300">{capsule.subSkill}</p>
                                </div>
                                <span className="px-2.5 py-1 bg-white/5 border border-white/10 rounded-lg text-[10px] font-black text-white uppercase">
                                    {capsule.level}
                                </span>
                            </div>

                            {/* Achievement Specs */}
                            <div className="grid grid-cols-2 gap-3">
                                <div className="bg-slate-800/30 p-2.5 rounded-xl border border-slate-800/50 flex items-center gap-3">
                                    <Clock className="w-4 h-4 text-slate-500" />
                                    <div>
                                        <p className="text-[9px] text-slate-500 uppercase">Duration</p>
                                        <p className="text-xs font-bold">{capsule.duration}</p>
                                    </div>
                                </div>
                                <div className="bg-slate-800/30 p-2.5 rounded-xl border border-slate-800/50 flex items-center gap-3">
                                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                                    <div>
                                        <p className="text-[9px] text-slate-500 uppercase">Confidence</p>
                                        <p className="text-xs font-bold">{capsule.confidence}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Outcome Section */}
                            <div className="space-y-1">
                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Verified Outcome</p>
                                <p className="text-xs leading-relaxed text-slate-400 italic bg-slate-950/30 p-3 rounded-lg border border-slate-800/30">
                                    "{capsule.outcome}"
                                </p>
                            </div>

                            {/* Hash Footer */}
                            <div className="flex items-center justify-between pt-4 border-t border-slate-800">
                                <p className="text-[9px] font-mono text-slate-600 truncate max-w-[150px]">
                                    ID: {capsule.hash}
                                </p>
                                <div className="flex gap-3">
                                    <button className="text-slate-500 hover:text-cyan-400 transition-colors">
                                        <Share2 className="w-4 h-4" />
                                    </button>
                                    <button className="text-slate-500 hover:text-white transition-colors">
                                        <ExternalLink className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SkillPortfolio;