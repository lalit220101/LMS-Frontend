import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { User, Mail, Phone, Camera, Save } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { PageHeader } from '@/components/common';
import { useAuthStore } from '@/store';
import { customerService } from '@/api';
import { toast } from 'sonner';

// ... (schema remains the same) ...

const profileSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters').optional().or(z.literal('')),
  middleName: z.string().optional().or(z.literal('')),
  lastName: z.string().min(2, 'Last name must be at least 2 characters').optional().or(z.literal('')),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  phone: z.string().optional().or(z.literal('')),
  designation: z.string().optional().or(z.literal('')),
  dob: z.string().optional().or(z.literal('')),
  gender: z.string().optional().or(z.literal('')),
  linkedinUrl: z.string().url('Invalid LinkedIn URL').optional().or(z.literal('')),
  githubUrl: z.string().url('Invalid GitHub URL').optional().or(z.literal('')),
  portfolio: z.string().url('Invalid Portfolio URL').optional().or(z.literal('')),
  currentCompany: z.string().optional().or(z.literal('')),
  yearOfExperience: z.number().optional(),
  expectedSalary: z.number().optional(),
  noticePeriod: z.number().optional(),
  skills: z.string().optional().or(z.literal('')),
  education: z.string().optional().or(z.literal('')),
  yearOfPassing: z.string().optional().or(z.literal('')),
});

type ProfileFormData = z.infer<typeof profileSchema>;

const ProfilePage = () => {
  const queryClient = useQueryClient();
  const { customer, setCustomer } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);

  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      try {
        const response = await customerService.getProfile();
        console.log('Profile Response:', response);
        // Handle various response structures
        const payload = (response as any).payload || response;
        if (Array.isArray(payload)) {
          return payload[0] ?? null;
        }
        return payload ?? null;
      } catch (error) {
        console.error('Profile fetch error:', error);
        return null;
      }
    },
  });

  const displayData = (profile || customer) as any;

  const getDefaultValues = (data: any): ProfileFormData => ({
    firstName: data?.FirstName || data?.firstName || '',
    middleName: data?.MiddleName || data?.middleName || '',
    lastName: data?.LastName || data?.lastName || '',
    email: data?.Email || data?.email || '',
    phone: data?.Mobile ? String(data.Mobile) : (data?.phone || ''),
    designation: data?.Designation || data?.designation || '',
    dob: data?.DOB ? new Date(data.DOB).toISOString().split('T')[0] : (data?.dob ? new Date(data.dob).toISOString().split('T')[0] : ''),
    gender: data?.Gender || data?.gender || '',
    linkedinUrl: data?.LinkedinUrl || data?.linkedinUrl || '',
    githubUrl: data?.GithubUrl || data?.githubUrl || '',
    portfolio: data?.Portfolio || data?.portfolio || '',
    currentCompany: data?.CurrentCompany || data?.currentCompany || '',
    yearOfExperience: (data?.YearOfExperience ?? data?.yearOfExperience) || undefined,
    expectedSalary: (data?.ExpectedSalary ?? data?.expectedSalary) || undefined,
    noticePeriod: (data?.NoticePeriod ?? data?.noticePeriod) || undefined,
    skills: data?.Skills || data?.skills || '',
    education: data?.Education || data?.education || '',
    yearOfPassing: data?.YearOfPassing || data?.yearOfPassing || '',
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: getDefaultValues(displayData),
  });

  // Update form values when data loads
  useEffect(() => {
    if (displayData) {
      // Logic to preserve existing name if full data is missing but partial data exists could be added here
      // But for now, we trust displayData (which prefers profile over customer)
      console.log('Resetting form with data:', displayData);
      reset(getDefaultValues(displayData));
    }
  }, [displayData, reset]);

  const updateMutation = useMutation({
    mutationFn: async (data: ProfileFormData) => {
      const response = await customerService.updateProfile(data);
      return response;
    },
    onSuccess: (response) => {
      if (response.payload) {
        setCustomer(response.payload);
      }
      toast.success('Profile updated successfully!');
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      setIsEditing(false);
    },
    onError: () => {
      toast.error('Failed to update profile');
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const response = await customerService.uploadProfilePicture(file);
      return response;
    },
    onSuccess: () => {
      toast.success('Profile picture updated!');
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
    onError: () => {
      toast.error('Failed to upload picture');
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadMutation.mutate(file);
    }
  };

  const onSubmit = (data: ProfileFormData) => {
    // Map form data to backend format (Capitalized keys)
    const apiData = {
      FirstName: data.firstName,
      MiddleName: data.middleName,
      LastName: data.lastName,
      // Email and Phone are read-only and not updated here
      Designation: data.designation,
      DOB: data.dob,
      Gender: data.gender,
      LinkedinUrl: data.linkedinUrl,
      GithubUrl: data.githubUrl,
      Portfolio: data.portfolio,
      CurrentCompany: data.currentCompany,
      YearOfExperience: data.yearOfExperience,
      ExpectedSalary: data.expectedSalary,
      NoticePeriod: data.noticePeriod,
      Skills: data.skills,
      Education: data.education,
      YearOfPassing: data.yearOfPassing,
    };

    updateMutation.mutate(apiData as any);
  };

  const handleCancel = () => {
    reset();
    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="flex gap-8">
          <Skeleton className="h-32 w-32 rounded-full" />
          <div className="flex-1 space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="flex gap-8">
          <Skeleton className="h-32 w-32 rounded-full" />
          <div className="flex-1 space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 mt-20 max-w-4xl mx-auto">
      <PageHeader
        title="My Profile"
        description="Manage your account settings"
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className='p-6'>
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
            <CardDescription>
              Update your personal details here
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
              {/* Avatar Section */}
              <div className="flex items-center gap-6">
                <div className="relative">
                  <Avatar className="h-24 w-24">
                    <AvatarImage className='object-cover' src={displayData?.profilePicture} />
                    <AvatarFallback className="text-2xl">
                      {displayData?.name?.charAt(0) || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <label
                    htmlFor="avatar-upload"
                    className="absolute bottom-0 right-0 p-1 bg-primary rounded-full cursor-pointer hover:bg-primary/90 transition-colors"
                  >
                    <Camera className="h-4 w-4 text-primary-foreground" />
                    <input
                      id="avatar-upload"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                  </label>
                </div>
                <div>
                  <h3 className="text-lg font-medium">{displayData?.name}</h3>
                  <p className="text-sm text-muted-foreground">{displayData?.email}</p>
                </div>
              </div>

              <div className="grid gap-6">
                {/* Contact Information (Read Only) */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold border-b pb-2">Contact Information</h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input id="email" {...register('email')} className="pl-10" disabled />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input id="phone" {...register('phone')} className="pl-10" disabled />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Personal Details */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold border-b pb-2">Personal Details</h3>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">First Name</Label>
                      <Input id="firstName" {...register('firstName')} disabled={!isEditing} />
                      {errors.firstName && <p className="text-sm text-destructive">{errors.firstName.message}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="middleName">Middle Name</Label>
                      <Input id="middleName" {...register('middleName')} disabled={!isEditing} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input id="lastName" {...register('lastName')} disabled={!isEditing} />
                      {errors.lastName && <p className="text-sm text-destructive">{errors.lastName.message}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="dob">Date of Birth</Label>
                      <Input id="dob" type="date" {...register('dob')} disabled={!isEditing} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="gender">Gender</Label>
                      <select
                        id="gender"
                        {...register('gender')}
                        className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        disabled={!isEditing}
                      >
                        <option value="">Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Professional Details */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold border-b pb-2">Professional Details</h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="designation">Designation</Label>
                      <Input id="designation" {...register('designation')} disabled={!isEditing} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="currentCompany">Current Company</Label>
                      <Input id="currentCompany" {...register('currentCompany')} disabled={!isEditing} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="yearOfExperience">Years of Experience</Label>
                      <Input
                        id="yearOfExperience"
                        type="number"
                        {...register('yearOfExperience', { valueAsNumber: true })}
                        disabled={!isEditing}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="noticePeriod">Notice Period (Days)</Label>
                      <Input
                        id="noticePeriod"
                        type="number"
                        {...register('noticePeriod', { valueAsNumber: true })}
                        disabled={!isEditing}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="expectedSalary">Expected Salary</Label>
                      <Input
                        id="expectedSalary"
                        type="number"
                        {...register('expectedSalary', { valueAsNumber: true })}
                        disabled={!isEditing}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="skills">Skills (Comma separated)</Label>
                    <Input id="skills" {...register('skills')} disabled={!isEditing} placeholder="React, Node.js, TypeScript..." />
                  </div>
                </div>

                {/* Education */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold border-b pb-2">Education</h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="education">Highest Education/Degree</Label>
                      <Input id="education" {...register('education')} disabled={!isEditing} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="yearOfPassing">Year of Passing</Label>
                      <Input id="yearOfPassing" {...register('yearOfPassing')} disabled={!isEditing} />
                    </div>
                  </div>
                </div>

                {/* Links & Portfolio */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold border-b pb-2">Links & Portfolio</h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="linkedinUrl">LinkedIn URL</Label>
                      <Input id="linkedinUrl" {...register('linkedinUrl')} disabled={!isEditing} placeholder="https://linkedin.com/in/..." />
                      {errors.linkedinUrl && <p className="text-sm text-destructive">{errors.linkedinUrl.message}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="githubUrl">GitHub URL</Label>
                      <Input id="githubUrl" {...register('githubUrl')} disabled={!isEditing} placeholder="https://github.com/..." />
                      {errors.githubUrl && <p className="text-sm text-destructive">{errors.githubUrl.message}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="portfolio">Portfolio URL</Label>
                      <Input id="portfolio" {...register('portfolio')} disabled={!isEditing} />
                      {errors.portfolio && <p className="text-sm text-destructive">{errors.portfolio.message}</p>}
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 justify-end">
                {isEditing ? (
                  <>
                    <Button type="button" variant="outline" onClick={handleCancel}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={updateMutation.isPending}>
                      <Save className="mr-2 h-4 w-4" />
                      {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </>
                ) : (
                  <Button type="button" onClick={() => setIsEditing(true)}>
                    Edit Profile
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default ProfilePage;
