
import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Copy, Gift, Users, Coins, CheckCircle2, Clock } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { walletService } from "@/api/services/wallet.service"
import { EmptyState } from "@/components/common"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default function ReferralsPage() {
    const [copied, setCopied] = useState(false)

    // Fetch referral stats
    const { data: statsResponse, isLoading: statsLoading } = useQuery({
        queryKey: ["referral-stats"],
        queryFn: async () => {
            const response = await walletService.getReferralStats()
            return response
        },
    })

    // Safely access payload - handle both wrapped and unwrapped responses
    const stats = (statsResponse?.payload || statsResponse) as any;

    // Fetch referred list
    const { data: referralsResponse, isLoading: listLoading } = useQuery({
        queryKey: ["referred-list"],
        queryFn: async () => {
            const response = await walletService.getReferredList()
            return response
        },
    })

    // Handle potential structural mismatch
    const referralsPayload: any = referralsResponse?.payload || referralsResponse;
    const referrals = Array.isArray(referralsPayload)
        ? referralsPayload
        : (referralsPayload?.customers || []);

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text)
        setCopied(true)
        toast.success("Copied to clipboard!")
        setTimeout(() => setCopied(false), 2000)
    }

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "completed":
                return <Badge className="bg-emerald-500 hover:bg-emerald-600">Completed</Badge>
            case "pending":
                return <Badge variant="secondary" className="bg-amber-100 text-amber-800 hover:bg-amber-200 dark:bg-amber-900/30 dark:text-amber-400">Pending</Badge>
            case "expired":
                return <Badge variant="destructive">Expired</Badge>
            default:
                return <Badge variant="outline">{status}</Badge>
        }
    }

    return (
        <div className="container mx-auto p-6 max-w-[1200px] mt-10 space-y-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold tracking-tight text-foreground">Referrals</h1>
                <p className="text-muted-foreground">
                    Invite friends and earn rewards when they join using your referral code.
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card className="p-4">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Earnings
                        </CardTitle>
                        <Coins className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        {statsLoading ? (
                            <Skeleton className="h-8 w-20" />
                        ) : (
                            <div className="text-2xl font-bold text-primary">
                                {stats?.totalEarnings || stats?.totalReferredCoins || 0} Coins
                            </div>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">
                            Lifetime earnings from referrals
                        </p>
                    </CardContent>
                </Card>
                <Card className="p-4">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Successful Referrals
                        </CardTitle>
                        <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        {statsLoading ? (
                            <Skeleton className="h-8 w-20" />
                        ) : (
                            <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                                {stats?.successfulReferrals || (referrals?.length) || 0}
                            </div>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">
                            Friends who completed sign up
                        </p>
                    </CardContent>
                </Card>
                <Card className="p-4">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Pending Referrals
                        </CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        {statsLoading ? (
                            <Skeleton className="h-8 w-20" />
                        ) : (
                            <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                                {stats?.pendingReferrals || 0}
                            </div>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">
                            Review in progress
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-6 md:grid-cols-12">
                {/* Invite Link Section */}
                <div className="md:col-span-12 lg:col-span-5 space-y-6">
                    <Card className="bg-primary/5 border-primary/20 p-4">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Gift className="h-5 w-5 text-primary" />
                                Your Referral Code
                            </CardTitle>
                            <CardDescription>
                                Share this code with your friends to earn rewards.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {statsLoading ? (
                                <div className="space-y-2">
                                    <Skeleton className="h-10 w-full" />
                                    <Skeleton className="h-10 w-full" />
                                </div>
                            ) : !stats?.customerReferralCode ? (
                                <div className="flex flex-col items-center gap-4 py-4">
                                    <p className="text-sm text-center text-muted-foreground">
                                        You don't have a referral code yet. Generate one to start earning!
                                    </p>
                                    <Button
                                        onClick={async () => {
                                            try {
                                                const res = await walletService.generateReferralCode();
                                                if (res.success) {
                                                    toast.success("Referral code generated!");
                                                    window.location.reload();
                                                } else {
                                                    toast.error(res.errorMessage || "Failed to generate code");
                                                }
                                            } catch (e: any) {
                                                toast.error(e.message || "Something went wrong");
                                            }
                                        }}
                                    >
                                        Generate Referral Code
                                    </Button>
                                </div>
                            ) : (
                                <>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-muted-foreground">Referral Code</label>
                                        <div className="flex gap-2">
                                            <div className="relative flex-1">
                                                <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                                                    <span className="font-mono font-bold text-primary">#</span>
                                                </div>
                                                <Input
                                                    readOnly
                                                    value={stats?.customerReferralCode || ""}
                                                    className="pl-7 font-mono font-bold text-lg tracking-wider"
                                                />
                                            </div>
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                onClick={() => handleCopy(stats?.customerReferralCode || "")}
                                            >
                                                {copied ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                                            </Button>
                                        </div>
                                    </div>
                                </>
                            )}
                        </CardContent>
                    </Card>

                    {/* How it works */}
                    <Card className="p-4">
                        <CardHeader>
                            <CardTitle className="text-base">How it works</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex gap-3">
                                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-primary font-bold text-sm">1</div>
                                <div>
                                    <h4 className="font-semibold text-sm">Invite Friends</h4>
                                    <p className="text-xs text-muted-foreground mt-1">Share your unique referral link or code with your friends.</p>
                                </div>
                            </div>
                            <div className="flex gap-3">
                                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-primary font-bold text-sm">2</div>
                                <div>
                                    <h4 className="font-semibold text-sm">They Join</h4>
                                    <p className="text-xs text-muted-foreground mt-1">Your friends sign up using your referral code.</p>
                                </div>
                            </div>
                            <div className="flex gap-3">
                                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-primary font-bold text-sm">3</div>
                                <div>
                                    <h4 className="font-semibold text-sm">You Earn</h4>
                                    <p className="text-xs text-muted-foreground mt-1">Both you and your friend earn coins when they complete their first purchase.</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Referral List */}
                <div className="md:col-span-12 lg:col-span-7">
                    <Card className="h-full flex flex-col p-4">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Users className="h-5 w-5" />
                                Referred Users
                            </CardTitle>
                            <CardDescription>
                                List of friends who have joined using your code.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="flex-1">
                            {listLoading ? (
                                <div className="space-y-4">
                                    {Array.from({ length: 5 }).map((_, i) => (
                                        <div key={i} className="flex items-center justify-between pb-4 border-b last:border-0 last:pb-0">
                                            <div className="flex items-center gap-3">
                                                <Skeleton className="h-10 w-10 rounded-full" />
                                                <div className="space-y-2">
                                                    <Skeleton className="h-4 w-32" />
                                                    <Skeleton className="h-3 w-24" />
                                                </div>
                                            </div>
                                            <Skeleton className="h-6 w-16 rounded-full" />
                                        </div>
                                    ))}
                                </div>
                            ) : referrals.length > 0 ? (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>User</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Joined Date</TableHead>
                                            <TableHead className="text-right">Reward</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {referrals.map((referral: any) => (
                                            <TableRow key={referral.custId || referral.id}>
                                                <TableCell>
                                                    <div className="font-medium text-foreground">
                                                        {referral.firstName ? `${referral.firstName} ${referral.lastName || ''}` : referral.referredName}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">{referral.email || referral.referredEmail}</div>
                                                </TableCell>
                                                <TableCell>
                                                    {getStatusBadge(referral.status || (referral.coins > 0 ? 'completed' : 'signed_up'))}
                                                </TableCell>
                                                <TableCell className="text-muted-foreground text-sm">
                                                    {new Date(referral.joinDate || referral.createdAt).toLocaleDateString()}
                                                </TableCell>
                                                <TableCell className="text-right font-medium text-primary">
                                                    {(referral.coins || referral.rewardAmount) > 0 ? `+${referral.coins || referral.rewardAmount}` : '-'}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            ) : (
                                <div className="h-full flex items-center justify-center p-8">
                                    <EmptyState
                                        icon={<Users className="h-10 w-10 text-muted-foreground/50" />}
                                        title="No referrals yet"
                                        description="Start inviting your friends to see them listed here."
                                        size="sm"
                                    />
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
