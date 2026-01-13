import { motion } from 'motion/react';
import {
    Rocket,
    ExternalLink,
    Sparkles,
    Trophy,
    Briefcase,
    Users,
    Star,
    Code,
    TrendingUp,
    Upload
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/common';

const features = [
    {
        icon: Star,
        title: 'Get Recognized',
        description: "Don't be a GPT warrior! Build & showcase your real projects to stand out.",
        color: 'text-yellow-500',
        bgColor: 'bg-yellow-500/10',
    },
    {
        icon: Briefcase,
        title: 'Get Hired',
        description: "Don't beg for a job — let companies come to you based on your real work.",
        color: 'text-blue-500',
        bgColor: 'bg-blue-500/10',
    },
    // {
    //     icon: TrendingUp,
    //     title: 'Sell Your Solutions',
    //     description: 'Learn - Build - Sell! Sell your projects & solutions to corporates.',
    //     color: 'text-green-500',
    //     bgColor: 'bg-green-500/10',
    // },

    // {
    //     icon: Users,
    //     title: 'Join Community',
    //     description: 'Connect with recruiters, founders, collaborators, and investors.',
    //     color: 'text-pink-500',
    //     bgColor: 'bg-pink-500/10',
    // },
    {
        icon: Code,
        title: 'Build Portfolio',
        description: 'Showcase your best projects to potential employers and clients.',
        color: 'text-orange-500',
        bgColor: 'bg-orange-500/10',
    },
];

const BuildrxPage = () => {
    return (
        <div className="space-y-6 mt-20 pb-20">
            <PageHeader
                title="Buildrx"
                description="Let The World See What You Can BUILD"
            />

            {/* Hero Section */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
            >
                <Card className="overflow-hidden bg-linear-to-br from-primary/10 via-background to-secondary/10 border-primary/20">
                    <CardContent className="p-8">
                        <div className="flex flex-col items-center text-center space-y-6">
                            <div className="h-20 w-20 rounded-full bg-primary/20 flex items-center justify-center">
                                <Rocket className="h-10 w-10 text-primary" />
                            </div>
                            <div className="space-y-3">
                                <h2 className="text-2xl md:text-3xl font-bold">
                                    Solution Showcase Platform for 2026
                                </h2>
                                <p className="text-muted-foreground max-w-2xl">
                                    BuildrX is a platform where innovators showcase their projects — whether it's a side-hustle app,
                                    a startup idea, a portfolio project, or something totally wild. Get feedback, visibility,
                                    and connect with people who actually care about what you're building.
                                </p>
                                <p className="text-lg font-semibold text-primary">
                                    💡 You build. The world notices.
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-3 justify-center">
                                <Button size="lg" className="gap-2" asChild>
                                    <a href="https://buildrx.org/" target="_blank" rel="noopener noreferrer">
                                        <ExternalLink className="h-4 w-4" />
                                        Explore Projects
                                    </a>
                                </Button>
                                <Button size="lg" variant="outline" className="gap-2" asChild>
                                    <a href="https://buildrx.org/how-to-use" target="_blank" rel="noopener noreferrer">
                                        How It Works
                                    </a>
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Features Grid */}
            <div className="space-y-4">
                <h3 className="text-xl font-semibold">Why BuildrX?</h3>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {features.map((feature, index) => {
                        const Icon = feature.icon;
                        return (
                            <motion.div
                                key={feature.title}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 + index * 0.05 }}
                            >
                                <Card className="h-full hover:shadow-lg transition-all hover:border-primary/30">
                                    <CardContent className="p-5">
                                        <div className="flex items-start gap-4">
                                            <div className={`h-10 w-10 rounded-lg ${feature.bgColor} flex items-center justify-center shrink-0`}>
                                                <Icon className={`h-5 w-5 ${feature.color}`} />
                                            </div>
                                            <div>
                                                <h4 className="font-semibold mb-1">{feature.title}</h4>
                                                <p className="text-sm text-muted-foreground">{feature.description}</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        );
                    })}
                </div>
            </div>

            {/* CTA Section */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
            >
                <Card className="bg-linear-to-r from-primary/5 via-primary/10 to-primary/5 border-primary/20">
                    <CardContent className="p-6">
                        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                            <div className="text-center md:text-left">
                                <h3 className="text-lg font-semibold">Ready to unleash your hidden potential?</h3>
                                <p className="text-sm text-muted-foreground">
                                    Your projects deserve the spotlight, and you deserve the opportunities that come with it.
                                </p>
                            </div>
                            <Button size="lg" className="gap-2 shrink-0" asChild>
                                <a href="https://buildrx.org/login" target="_blank" rel="noopener noreferrer">
                                    <Upload className="h-4 w-4" />
                                    Upload Your Project
                                </a>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Marquee Banner at Bottom */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="fixed bottom-0 left-0 right-0 z-50"
            >
                <div className="bg-linear-to-r from-primary via-primary/90 to-primary overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-2">
                        {/* Marquee Text */}
                        <div className="flex-1 overflow-hidden">
                            <div className="animate-marquee flex items-center gap-8 whitespace-nowrap">
                                <span className="flex items-center gap-2 text-primary-foreground font-medium">
                                    <Sparkles className="h-4 w-4" />
                                    We are live with Buildrx!
                                </span>
                                <span className="text-primary-foreground/80">•</span>
                                <span className="flex items-center gap-2 text-primary-foreground font-medium">
                                    <Sparkles className="h-4 w-4" />
                                    We are live with Buildrx!
                                </span>
                                <span className="text-primary-foreground/80">•</span>
                                <span className="flex items-center gap-2 text-primary-foreground font-medium">
                                    <Sparkles className="h-4 w-4" />
                                    We are live with Buildrx!
                                </span>
                                <span className="text-primary-foreground/80">•</span>
                                <span className="flex items-center gap-2 text-primary-foreground font-medium">
                                    <Sparkles className="h-4 w-4" />
                                    We are live with Buildrx!
                                </span>
                            </div>
                        </div>

                        {/* CTA Button */}
                        <Button
                            variant="secondary"
                            size="sm"
                            className="ml-4 shrink-0 gap-2 font-semibold shadow-lg hover:scale-105 transition-transform"
                            asChild
                        >
                            <a href="https://buildrx.org/" target="_blank" rel="noopener noreferrer">
                                <Rocket className="h-4 w-4" />
                                Upload Projects
                            </a>
                        </Button>
                    </div>
                </div>
            </motion.div>

            {/* CSS for Marquee Animation */}
            <style>{`
        @keyframes marquee {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .animate-marquee {
          animation: marquee 15s linear infinite;
        }
      `}</style>
        </div>
    );
};

export default BuildrxPage;
