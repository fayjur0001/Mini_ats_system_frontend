import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { updateProfile, changePassword } from '@/features/auth/authSlice';
import { fetchCandidates } from '@/features/candidates/candidateSlice';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { User, Lock } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import Meta from '@/components/shared/Meta';

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'Password must be at least 6 characters'),
  confirmNewPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmNewPassword, {
  message: "Passwords don't match",
  path: ["confirmNewPassword"],
});

type ProfileFormValues = z.infer<typeof profileSchema>;
type PasswordFormValues = z.infer<typeof passwordSchema>;

const Profile = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { candidates } = useAppSelector((state) => state.candidates);

  useEffect(() => {
    if (user?.role === 'candidate' && user.email) {
      dispatch(fetchCandidates({ search: user.email }));
    }
  }, [dispatch, user]);

  const candidateInfo = user?.role === 'candidate' && candidates.length > 0 ? candidates[0] : null;

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'applied': 'bg-blue-100 text-blue-800 hover:bg-blue-100',
      'scheduled_first': 'bg-purple-100 text-purple-800 hover:bg-purple-100',
      'passed_first': 'bg-green-100 text-green-800 hover:bg-green-100',
      'rejected_first': 'bg-red-100 text-red-800 hover:bg-red-100',
      'scheduled_second': 'bg-indigo-100 text-indigo-800 hover:bg-indigo-100',
      'passed_second': 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100',
      'hired': 'bg-teal-100 text-teal-800 hover:bg-teal-100',
      'rejected': 'bg-rose-100 text-rose-800 hover:bg-rose-100',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const {
    register: registerProfile,
    handleSubmit: handleSubmitProfile,
    formState: { errors: profileErrors, isSubmitting: isProfileSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    reset: resetPassword,
    formState: { errors: passwordErrors, isSubmitting: isPasswordSubmitting },
  } = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
  });

  const onProfileSubmit = async (data: ProfileFormValues) => {
    const result = await dispatch(updateProfile(data));
    if (updateProfile.fulfilled.match(result)) {
      toast.success('Profile updated successfully');
    }
  };

  const onPasswordSubmit = async (data: PasswordFormValues) => {
    const result = await dispatch(changePassword({
      currentPassword: data.currentPassword,
      newPassword: data.newPassword,
    }));
    
    if (changePassword.fulfilled.match(result)) {
      toast.success('Password changed successfully');
      resetPassword();
    }
  };

  return (
    <div className="space-y-6">
      <Meta title="Profile" />
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Profile Settings</h1>
        <p className="text-sm text-gray-500">Manage your account settings and preferences.</p>
      </div>

      {candidateInfo && (
        <Card>
          <CardHeader>
            <CardTitle>Application Status</CardTitle>
            <CardDescription>Current status of your application.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-gray-500">Status:</span>
              <Badge className={getStatusColor(candidateInfo.status)}>
                {candidateInfo.status.replace(/_/g, ' ')}
              </Badge>
            </div>
            {candidateInfo.notes && (
              <div className="mt-4">
                <span className="text-sm font-medium text-gray-500">Notes:</span>
                <p className="mt-1 text-sm text-gray-900">{candidateInfo.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="general" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>
        
        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>General Information</CardTitle>
              <CardDescription>Update your personal details.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitProfile(onProfileSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <div className="relative">
                    <User className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                    <Input
                      id="name"
                      className="pl-9"
                      {...registerProfile('name')}
                    />
                  </div>
                  {profileErrors.name && (
                    <p className="text-sm text-red-500">{profileErrors.name.message}</p>
                  )}
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    {...registerProfile('email')}
                    disabled
                  />
                  <p className="text-xs text-gray-500">Email cannot be changed</p>
                </div>

                <div className="flex justify-end">
                  <Button type="submit" disabled={isProfileSubmitting}>
                    {isProfileSubmitting ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle>Security</CardTitle>
              <CardDescription>Change your password.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitPassword(onPasswordSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                    <Input
                      id="currentPassword"
                      type="password"
                      className="pl-9"
                      {...registerPassword('currentPassword')}
                    />
                  </div>
                  {passwordErrors.currentPassword && (
                    <p className="text-sm text-red-500">{passwordErrors.currentPassword.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="newPassword">New Password</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    {...registerPassword('newPassword')}
                  />
                  {passwordErrors.newPassword && (
                    <p className="text-sm text-red-500">{passwordErrors.newPassword.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmNewPassword">Confirm New Password</Label>
                  <Input
                    id="confirmNewPassword"
                    type="password"
                    {...registerPassword('confirmNewPassword')}
                  />
                  {passwordErrors.confirmNewPassword && (
                    <p className="text-sm text-red-500">{passwordErrors.confirmNewPassword.message}</p>
                  )}
                </div>

                <div className="flex justify-end">
                  <Button type="submit" disabled={isPasswordSubmitting}>
                    {isPasswordSubmitting ? 'Changing Password...' : 'Change Password'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Profile;
