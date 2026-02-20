'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import PageTransition from '@/components/PageTransition';
import ActionCard from '@/components/ActionCard';
import { mockUser, getDueVocabularies, getRandomGrammarPrompt } from '@/lib/mock-data';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export default function Dashboard() {
  const dueCount = getDueVocabularies().length;
  const [greeting, setGreeting] = useState('Good Evening');
  const [grammarPrompt, setGrammarPrompt] = useState('');
  const [isWeekend, setIsWeekend] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setGreeting(getGreeting());
    setGrammarPrompt(getRandomGrammarPrompt());
    const day = new Date().getDay();
    setIsWeekend(day === 0 || day === 6);
    setMounted(true);
  }, []);

  return (
    <PageTransition>
      <div className="space-y-8">
        {/* Greeting Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="space-y-2"
        >
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            {greeting},{' '}
            <span className="gradient-text-animated text-4xl sm:text-5xl">{mockUser.name}</span>
          </h1>
          <div className="flex items-center gap-4">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              whileHover={{ scale: 1.05 }}
              transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-accent-amber/10 border border-accent-amber/20 cursor-default"
            >
              <span className="text-lg float-pulse">🔥</span>
              <span className="text-sm font-semibold text-accent-amber">
                {mockUser.dailyStreak} Day Streak
              </span>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-amber opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-accent-amber" />
              </span>
            </motion.div>
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              whileHover={{ scale: 1.05 }}
              transition={{ delay: 0.4, type: 'spring', stiffness: 200 }}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-accent-emerald/10 border border-accent-emerald/20 cursor-default"
            >
              <span className="text-lg">📚</span>
              <span className="text-sm font-semibold text-accent-emerald">
                {mockUser.wordsLearned} Words Learned
              </span>
            </motion.div>
          </div>
        </motion.div>

        {/* Stats Bar */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-3"
        >
          {[
            { label: 'Level', value: mockUser.level, icon: '⭐', color: 'text-accent-violet' },
            { label: 'Total Points', value: mockUser.totalPoints.toLocaleString(), icon: '💰', color: 'text-accent-amber' },
            { label: 'Words Due', value: dueCount, icon: '📝', color: 'text-accent-blue' },
            { label: 'Streak', value: `${mockUser.dailyStreak} days`, icon: '🔥', color: 'text-accent-red' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              whileHover={{ y: -4, scale: 1.03, transition: { duration: 0.2 } }}
              transition={{ delay: 0.3 + i * 0.1, duration: 0.5, type: 'spring', stiffness: 150 }}
              className="glass rounded-xl p-4 text-center cursor-default hover:border-border-glow hover:bg-card-hover transition-colors duration-300"
            >
              <motion.span
                className="text-xl inline-block"
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 2, repeat: Infinity, delay: i * 0.3, ease: 'easeInOut' }}
              >
                {stat.icon}
              </motion.span>
              <p className={`text-xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
              <p className="text-xs text-text-secondary mt-0.5">{stat.label}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Action Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Daily Review Card */}
          <ActionCard
            icon="🧠"
            title="Daily Review (SRS)"
            subtitle={`${dueCount} vocabularies are due for review today. Keep your streak alive!`}
            accentColor="blue"
            delay={0.3}
          >
            <Link href="/flashcard">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-3 rounded-xl bg-accent-blue text-white font-semibold text-sm tracking-wide transition-all duration-200 hover:bg-accent-blue/90 glow-blue"
              >
                START REVIEW →
              </motion.button>
            </Link>
          </ActionCard>

          {/* Daily Journal Card */}
          <ActionCard
            icon="✍️"
            title="Daily Journal"
            subtitle={grammarPrompt}
            accentColor="emerald"
            delay={0.4}
          >
            <Link href="/journal">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-3 rounded-xl bg-accent-emerald text-white font-semibold text-sm tracking-wide transition-all duration-200 hover:bg-accent-emerald/90 glow-emerald"
              >
                WRITE NOW →
              </motion.button>
            </Link>
          </ActionCard>

          {/* Weekly Test Card */}
          <ActionCard
            icon="🏆"
            title="Weekly Test"
            subtitle={
              isWeekend
                ? 'The weekly test is available! Test your knowledge now.'
                : 'Available every weekend. Review more words to prepare!'
            }
            accentColor="violet"
            locked={!isWeekend}
            delay={0.5}
          >
            {isWeekend && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-3 rounded-xl bg-accent-violet text-white font-semibold text-sm tracking-wide transition-all duration-200 hover:bg-accent-violet/90"
              >
                TAKE TEST →
              </motion.button>
            )}
          </ActionCard>
        </div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.5 }}
        >
          <h2 className="text-lg font-semibold mb-4 text-foreground">Recent Activity</h2>
          <div className="space-y-3">
            {[
              { action: 'Reviewed 15 flashcards', time: '2 hours ago', icon: '🃏', points: '+30' },
              { action: 'Wrote daily journal entry', time: 'Yesterday', icon: '✍️', points: '+20' },
              { action: 'Learned 5 new words', time: '2 days ago', icon: '📖', points: '+25' },
            ].map((activity, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 + i * 0.1 }}
                className="flex items-center justify-between p-4 rounded-xl glass hover:bg-card-hover transition-colors duration-200"
              >
                <div className="flex items-center gap-3">
                  <span className="text-lg">{activity.icon}</span>
                  <div>
                    <p className="text-sm font-medium text-foreground">{activity.action}</p>
                    <p className="text-xs text-text-muted">{activity.time}</p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-accent-emerald">{activity.points}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </PageTransition>
  );
}
