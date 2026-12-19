import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Button,
  Grid,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { PageHeader } from '../../components/PageHeader';
import { useLanguage } from '../../i18n/LanguageContext';
import { getPublicMahallu, submitContactInquiry } from '../../services/public';

const contactSchema = z.object({
  name: z.string().min(2, 'Please enter your full name'),
  phone: z.string().min(7, 'Please enter a valid phone number'),
  email: z.string().email('Enter a valid email address').optional().or(z.literal('')),
  subject: z.string().min(3, 'Please enter a subject'),
  message: z.string().min(10, 'Please enter at least 10 characters'),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactPage() {
  const { locale } = useLanguage();
  const [referenceId, setReferenceId] = useState<string | null>(null);

  const overviewQuery = useQuery({
    queryKey: ['public', 'mahallu'],
    queryFn: getPublicMahallu,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: '', phone: '', email: '', subject: '', message: '' },
  });

  const mutation = useMutation({
    mutationFn: (values: ContactFormValues) =>
      submitContactInquiry({
        name: values.name,
        phone: values.phone,
        email: values.email || undefined,
        subject: values.subject,
        message: values.message,
      }),
    onSuccess: (data) => {
      setReferenceId(data.referenceId);
      reset();
    },
  });

  const mahallu = overviewQuery.data?.mahallu;

  return (
    <Stack spacing={3}>
      <PageHeader
        eyebrow={locale === 'ml' ? 'ബന്ധപ്പെടുക' : 'MAHALLU OFFICE'}
        title={locale === 'ml' ? 'മഹല്ല് ഓഫീസുമായി ബന്ധപ്പെടുക' : 'Contact Mahallu Office'}
        subtitle="Send general enquiries regarding Madrasa admissions, office timings, or community programmes."
      />

      <Grid container spacing={3}>
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h3" gutterBottom>
              Office Contact Details
            </Typography>
            <Stack spacing={2} sx={{ mt: 2 }}>
              <Stack direction="row" spacing={1.5} alignItems="flex-start">
                <MapPin size={18} color="#176344" />
                <div>
                  <Typography variant="subtitle2" fontWeight={600}>
                    Address
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {mahallu
                      ? `${mahallu.address}, ${mahallu.district} – ${mahallu.pincode}`
                      : 'Masjid Road, Puthanpally PO, Malappuram, Kerala'}
                  </Typography>
                </div>
              </Stack>

              <Stack direction="row" spacing={1.5} alignItems="flex-start">
                <Phone size={18} color="#176344" />
                <div>
                  <Typography variant="subtitle2" fontWeight={600}>
                    Office Phone
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {mahallu?.phone ?? '+91 494 242 5108'}
                  </Typography>
                </div>
              </Stack>

              <Stack direction="row" spacing={1.5} alignItems="flex-start">
                <Mail size={18} color="#176344" />
                <div>
                  <Typography variant="subtitle2" fontWeight={600}>
                    Email
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {mahallu?.email ?? 'office@puthanpallymahallu.example.org'}
                  </Typography>
                </div>
              </Stack>

              <Stack direction="row" spacing={1.5} alignItems="flex-start">
                <Clock size={18} color="#176344" />
                <div>
                  <Typography variant="subtitle2" fontWeight={600}>
                    Office Hours
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {mahallu?.officeHours ?? 'Saturday – Thursday: 9:30 AM – 1:00 PM'}
                  </Typography>
                </div>
              </Stack>
            </Stack>
          </Paper>
        </Grid>

        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h3" gutterBottom>
              Send an Office Enquiry
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
              Registered Mahallu members requesting certificates or welfare support should sign in
              to the Member Portal for tracked service requests.
            </Typography>

            {referenceId ? (
              <Alert severity="success" sx={{ mb: 2 }}>
                Inquiry recorded in the Mahallu office queue. Reference ID:{' '}
                <strong>{referenceId}</strong>
              </Alert>
            ) : null}

            {mutation.isError ? (
              <Alert severity="error" sx={{ mb: 2 }}>
                Could not submit your inquiry. Please verify backend API connectivity and try again.
              </Alert>
            ) : null}

            <Stack
              component="form"
              spacing={2}
              onSubmit={handleSubmit((values) => mutation.mutate(values))}
            >
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Full Name"
                    {...register('name')}
                    error={Boolean(errors.name)}
                    helperText={errors.name?.message}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Phone Number"
                    {...register('phone')}
                    error={Boolean(errors.phone)}
                    helperText={errors.phone?.message}
                  />
                </Grid>
              </Grid>

              <TextField
                fullWidth
                label="Email (optional)"
                {...register('email')}
                error={Boolean(errors.email)}
                helperText={errors.email?.message}
              />

              <TextField
                fullWidth
                label="Subject"
                {...register('subject')}
                error={Boolean(errors.subject)}
                helperText={errors.subject?.message}
              />

              <TextField
                fullWidth
                multiline
                rows={4}
                label="Message"
                {...register('message')}
                error={Boolean(errors.message)}
                helperText={errors.message?.message}
              />

              <div>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={mutation.isPending}
                  startIcon={<Send size={16} />}
                >
                  {mutation.isPending ? 'Submitting…' : 'Submit Inquiry'}
                </Button>
              </div>
            </Stack>
          </Paper>
        </Grid>
      </Grid>
    </Stack>
  );
}
