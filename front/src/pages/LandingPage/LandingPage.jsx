import { useState } from 'react';
import './LandingPage.css';

export default function LandingPage() {
    const [workHours, setWorkHours] = useState(8);
    const [sleepHours, setSleepHours] = useState(8);
    const [leisureHours, setLeisureHours] = useState(8);

    const totalHours = workHours + sleepHours + leisureHours;
    const remainingHours = 24 - totalHours;

    // Calculate percentages for the donut chart
    const workPercent = (workHours / 24) * 100;
    const sleepPercent = (sleepHours / 24) * 100;
    const leisurePercent = (leisureHours / 24) * 100;

    return (
        <div className="landing-page min-h-screen bg-slate-950 text-white">
            {/* Day Sculptor Section */}
            <section id="day-sculptor" className="day-sculptor-section py-20 px-4 sm:px-6 lg:px-8">
                <div className="container mx-auto max-w-6xl">
                    <div className="text-center mb-12">
                        <h2 className="text-4xl sm:text-5xl font-bold mb-4">The Day Sculptor</h2>
                        <p className="text-xl text-slate-400 max-w-2xl mx-auto">
                            Visualize and sculpt your ideal 24-hour day. Adjust the sliders to see how your time flows.
                        </p>
                    </div>

                    <div className="glass-card bg-slate-900/40 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-8 sm:p-12">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                            {/* Sliders */}
                            <div className="space-y-8">
                                {/* Work Slider */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <label className="text-lg font-semibold flex items-center gap-2">
                                            <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                            </svg>
                                            Work (Arrangements)
                                        </label>
                                        <span className="text-2xl font-bold text-blue-400">{workHours}h</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="0"
                                        max={24 - sleepHours - leisureHours}
                                        value={workHours}
                                        onChange={(e) => {
                                            const newValue = parseInt(e.target.value);
                                            const maxValue = 24 - sleepHours - leisureHours;
                                            setWorkHours(Math.min(newValue, maxValue));
                                        }}
                                        className="w-full h-3 bg-slate-700 rounded-lg appearance-none cursor-pointer slider-blue"
                                        style={{
                                            background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${(workHours / 24) * 100}%, #334155 ${(workHours / 24) * 100}%, #334155 100%)`
                                        }}
                                    />
                                </div>

                                {/* Sleep Slider */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <label className="text-lg font-semibold flex items-center gap-2">
                                            <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                                            </svg>
                                            Sleep (Rest)
                                        </label>
                                        <span className="text-2xl font-bold text-purple-400">{sleepHours}h</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="0"
                                        max={24 - workHours - leisureHours}
                                        value={sleepHours}
                                        onChange={(e) => {
                                            const newValue = parseInt(e.target.value);
                                            const maxValue = 24 - workHours - leisureHours;
                                            setSleepHours(Math.min(newValue, maxValue));
                                        }}
                                        className="w-full h-3 bg-slate-700 rounded-lg appearance-none cursor-pointer slider-purple"
                                        style={{
                                            background: `linear-gradient(to right, #a855f7 0%, #a855f7 ${(sleepHours / 24) * 100}%, #334155 ${(sleepHours / 24) * 100}%, #334155 100%)`
                                        }}
                                    />
                                </div>

                                {/* Leisure Slider */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <label className="text-lg font-semibold flex items-center gap-2">
                                            <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                            </svg>
                                            Leisure (Tasks/Life)
                                        </label>
                                        <span className="text-2xl font-bold text-emerald-400">{leisureHours}h</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="0"
                                        max={24 - workHours - sleepHours}
                                        value={leisureHours}
                                        onChange={(e) => {
                                            const newValue = parseInt(e.target.value);
                                            const maxValue = 24 - workHours - sleepHours;
                                            setLeisureHours(Math.min(newValue, maxValue));
                                        }}
                                        className="w-full h-3 bg-slate-700 rounded-lg appearance-none cursor-pointer slider-emerald"
                                        style={{
                                            background: `linear-gradient(to right, #10b981 0%, #10b981 ${(leisureHours / 24) * 100}%, #334155 ${(leisureHours / 24) * 100}%, #334155 100%)`
                                        }}
                                    />
                                </div>

                                {/* Total Hours Display */}
                                <div className="pt-4 border-t border-slate-700">
                                    <div className="flex items-center justify-between">
                                        <span className="text-lg font-semibold">Total Allocated</span>
                                        <span className={`text-2xl font-bold ${totalHours === 24 ? 'text-emerald-400' : totalHours > 24 ? 'text-red-400' : 'text-slate-400'}`}>
                                            {totalHours}h / 24h
                                        </span>
                                    </div>
                                    {remainingHours > 0 && (
                                        <p className="text-sm text-slate-500 mt-2">You have {remainingHours} hour{remainingHours !== 1 ? 's' : ''} remaining</p>
                                    )}
                                    {remainingHours < 0 && (
                                        <p className="text-sm text-red-400 mt-2">You've exceeded 24 hours by {Math.abs(remainingHours)} hour{Math.abs(remainingHours) !== 1 ? 's' : ''}</p>
                                    )}
                                </div>
                            </div>

                            {/* Donut Chart */}
                            <div className="flex flex-col items-center justify-center">
                                <div className="relative w-64 h-64 sm:w-80 sm:h-80">
                                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
                                        <circle
                                            cx="100"
                                            cy="100"
                                            r="80"
                                            fill="none"
                                            stroke="rgba(51, 65, 85, 0.3)"
                                            strokeWidth="40"
                                        />
                                        <circle
                                            cx="100"
                                            cy="100"
                                            r="80"
                                            fill="none"
                                            stroke="#3b82f6"
                                            strokeWidth="40"
                                            strokeDasharray={`${2 * Math.PI * 80 * (workPercent / 100)} ${2 * Math.PI * 80}`}
                                            strokeDashoffset="0"
                                        />
                                        <circle
                                            cx="100"
                                            cy="100"
                                            r="80"
                                            fill="none"
                                            stroke="#a855f7"
                                            strokeWidth="40"
                                            strokeDasharray={`${2 * Math.PI * 80 * (sleepPercent / 100)} ${2 * Math.PI * 80}`}
                                            strokeDashoffset={`-${2 * Math.PI * 80 * (workPercent / 100)}`}
                                        />
                                        <circle
                                            cx="100"
                                            cy="100"
                                            r="80"
                                            fill="none"
                                            stroke="#10b981"
                                            strokeWidth="40"
                                            strokeDasharray={`${2 * Math.PI * 80 * (leisurePercent / 100)} ${2 * Math.PI * 80}`}
                                            strokeDashoffset={`-${2 * Math.PI * 80 * ((workPercent + sleepPercent) / 100)}`}
                                        />
                                    </svg>
                                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                                        <div className="text-4xl font-bold">{totalHours}</div>
                                        <div className="text-sm text-slate-400">hours</div>
                                    </div>
                                </div>
                                <div className="mt-8 grid grid-cols-3 gap-4 text-center">
                                    <div>
                                        <div className="w-4 h-4 bg-blue-500 rounded-full mx-auto mb-2"></div>
                                        <div className="text-sm text-slate-300">Work</div>
                                        <div className="text-xs text-slate-500">{workHours}h</div>
                                    </div>
                                    <div>
                                        <div className="w-4 h-4 bg-purple-500 rounded-full mx-auto mb-2"></div>
                                        <div className="text-sm text-slate-300">Sleep</div>
                                        <div className="text-xs text-slate-500">{sleepHours}h</div>
                                    </div>
                                    <div>
                                        <div className="w-4 h-4 bg-emerald-500 rounded-full mx-auto mb-2"></div>
                                        <div className="text-sm text-slate-300">Leisure</div>
                                        <div className="text-xs text-slate-500">{leisureHours}h</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Feature Cards Section */}
            <section className="features-section py-20 px-4 sm:px-6 lg:px-8">
                <div className="container mx-auto max-w-6xl">
                    <div className="text-center mb-12">
                        <h2 className="text-4xl sm:text-5xl font-bold mb-4">Powerful Features</h2>
                        <p className="text-xl text-slate-400 max-w-2xl mx-auto">
                            Everything you need to master your time and stay organized.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {/* Card 1: Smart Scheduling */}
                        <div className="glass-card bg-gradient-to-br from-blue-900/20 to-blue-800/10 backdrop-blur-xl border border-blue-700/30 rounded-2xl p-8 hover:border-blue-600/50 transition-all duration-300 hover:transform hover:scale-105">
                            <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mb-4">
                                <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                            </div>
                            <h3 className="text-2xl font-bold mb-3 text-blue-300">Smart Scheduling</h3>
                            <p className="text-slate-300 leading-relaxed">
                                Intelligent arrangement management that helps you organize your work commitments and meetings with ease. Never miss an important appointment again.
                            </p>
                        </div>

                        {/* Card 2: Collaborate */}
                        <div className="glass-card bg-gradient-to-br from-purple-900/20 to-purple-800/10 backdrop-blur-xl border border-purple-700/30 rounded-2xl p-8 hover:border-purple-600/50 transition-all duration-300 hover:transform hover:scale-105">
                            <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mb-4">
                                <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                            </div>
                            <h3 className="text-2xl font-bold mb-3 text-purple-300">Collaborate</h3>
                            <p className="text-slate-300 leading-relaxed">
                                Share your calendars with friends and colleagues. Coordinate schedules seamlessly and stay in sync with your team.
                            </p>
                        </div>

                        {/* Card 3: Task Tracking */}
                        <div className="glass-card bg-gradient-to-br from-emerald-900/20 to-emerald-800/10 backdrop-blur-xl border border-emerald-700/30 rounded-2xl p-8 hover:border-emerald-600/50 transition-all duration-300 hover:transform hover:scale-105">
                            <div className="w-12 h-12 bg-emerald-500/20 rounded-lg flex items-center justify-center mb-4">
                                <svg className="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                                </svg>
                            </div>
                            <h3 className="text-2xl font-bold mb-3 text-emerald-300">Task Tracking</h3>
                            <p className="text-slate-300 leading-relaxed">
                                Manage your to-do lists and life tasks efficiently. Track progress, set reminders, and achieve your goals with our intuitive task management system.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="footer-section py-12 px-4 sm:px-6 lg:px-8 border-t border-slate-800">
                <div className="container mx-auto max-w-6xl text-center">
                    <p className="text-slate-400 text-sm">
                        Powered by React, Node.js, MongoDB & Docker.
                    </p>
                </div>
            </footer>
        </div>
    );
}

