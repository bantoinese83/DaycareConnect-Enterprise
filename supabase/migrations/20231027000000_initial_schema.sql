--- Create the 'public' schema tables ---

-- Create tables first, then add RLS policies after initial setup --

-- profiles table (extends auth.users)
CREATE TABLE public.profiles (
    id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL PRIMARY KEY,
    email text UNIQUE NOT NULL,
    first_name text NOT NULL,
    last_name text NOT NULL,
    role text NOT NULL CHECK (role IN ('employee', 'corporate_admin', 'provider_admin')),
    corporation_id uuid REFERENCES public.corporations(id) ON DELETE SET NULL,
    daycare_provider_id uuid REFERENCES public.daycare_providers(id) ON DELETE SET NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);
COMMENT ON TABLE public.profiles IS 'User profiles for employees, corporate admins, and provider admins.';

-- RLS for profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Corporate admins can view employee profiles in their corporation" ON public.profiles FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'corporate_admin' AND corporation_id = public.profiles.corporation_id)
);
CREATE POLICY "Corporate admins can update employee profiles in their corporation" ON public.profiles FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'corporate_admin' AND corporation_id = public.profiles.corporation_id)
);
CREATE POLICY "Provider admins can view profiles linked to their daycare" ON public.profiles FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'provider_admin' AND daycare_provider_id = public.profiles.daycare_provider_id)
);

-- corporations table
CREATE TABLE public.corporations (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    name text UNIQUE NOT NULL,
    contact_person_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
    billing_email text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);
COMMENT ON TABLE public.corporations IS 'Information about the corporate clients.';

-- RLS for corporations
ALTER TABLE public.corporations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Corporations visible to their admins" ON public.corporations FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'corporate_admin' AND corporation_id = public.corporations.id)
);
CREATE POLICY "Corporations visible to their employees" ON public.corporations FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'employee' AND corporation_id = public.corporations.id)
);
CREATE POLICY "Corporate admins can update their corporation" ON public.corporations FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'corporate_admin' AND corporation_id = public.corporations.id)
);

-- children table
CREATE TABLE public.children (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    parent_user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    first_name text NOT NULL,
    last_name text NOT NULL,
    date_of_birth date NOT NULL,
    allergies text,
    special_needs text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);
COMMENT ON TABLE public.children IS 'Details about employee children.';

-- RLS for children
ALTER TABLE public.children ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Employees can manage their own children" ON public.children FOR ALL USING (parent_user_id = auth.uid());
CREATE POLICY "Corporate admins can view children in their corporation" ON public.children FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.profiles p JOIN public.corporations c ON p.corporation_id = c.id WHERE p.id = auth.uid() AND p.role = 'corporate_admin' AND p.corporation_id = (SELECT corporation_id FROM public.profiles WHERE id = parent_user_id)) 
);
CREATE POLICY "Provider admins can view children enrolled in their daycare" ON public.children FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.enrollments e WHERE e.child_id = public.children.id AND e.daycare_provider_id = (SELECT daycare_provider_id FROM public.profiles WHERE id = auth.uid()))
);

-- daycare_providers table
CREATE TABLE public.daycare_providers (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    name text UNIQUE NOT NULL,
    address text NOT NULL,
    phone_number text NOT NULL,
    email text NOT NULL,
    capacity integer NOT NULL,
    operating_hours text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);
COMMENT ON TABLE public.daycare_providers IS 'Information about approved daycare providers.';

-- RLS for daycare_providers
ALTER TABLE public.daycare_providers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "All authenticated users can view daycare providers" ON public.daycare_providers FOR SELECT USING (true);
CREATE POLICY "Corporate admins can manage daycare providers" ON public.daycare_providers FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'corporate_admin')
);
CREATE POLICY "Provider admins can update their own daycare provider" ON public.daycare_providers FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'provider_admin' AND daycare_provider_id = public.daycare_providers.id)
);

-- subsidy_programs table
CREATE TABLE public.subsidy_programs (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    corporation_id uuid REFERENCES public.corporations(id) ON DELETE CASCADE NOT NULL,
    name text NOT NULL,
    description text,
    type text NOT NULL CHECK (type IN ('flat_rate', 'percentage', 'tiered')),
    amount_or_percentage numeric NOT NULL,
    max_annual_benefit numeric,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);
COMMENT ON TABLE public.subsidy_programs IS 'Defines corporate childcare subsidy programs.';

-- RLS for subsidy_programs
ALTER TABLE public.subsidy_programs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Corporate admins and employees can view their corporation''s subsidy programs" ON public.subsidy_programs FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND corporation_id = public.subsidy_programs.corporation_id)
);
CREATE POLICY "Corporate admins can manage their corporation''s subsidy programs" ON public.subsidy_programs FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'corporate_admin' AND corporation_id = public.subsidy_programs.corporation_id)
);

-- enrollments table
CREATE TABLE public.enrollments (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    child_id uuid REFERENCES public.children(id) ON DELETE CASCADE NOT NULL,
    daycare_provider_id uuid REFERENCES public.daycare_providers(id) ON DELETE CASCADE NOT NULL,
    subsidy_program_id uuid REFERENCES public.subsidy_programs(id) ON DELETE SET NULL,
    start_date date NOT NULL,
    end_date date,
    status text NOT NULL CHECK (status IN ('pending', 'approved', 'waitlisted', 'active', 'completed', 'cancelled')) DEFAULT 'pending',
    corporate_subsidy_amount numeric DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);
COMMENT ON TABLE public.enrollments IS 'Records and manages child enrollments with daycare providers.';

-- RLS for enrollments
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Employees can manage their child''s enrollments" ON public.enrollments FOR ALL USING (
  EXISTS (SELECT 1 FROM public.children WHERE id = public.enrollments.child_id AND parent_user_id = auth.uid())
);
CREATE POLICY "Provider admins can manage enrollments for their daycare" ON public.enrollments FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'provider_admin' AND daycare_provider_id = public.enrollments.daycare_provider_id)
);
CREATE POLICY "Corporate admins can view/update enrollments in their corporation" ON public.enrollments FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles p JOIN public.children c ON c.parent_user_id = p.id WHERE p.id = auth.uid() AND p.role = 'corporate_admin' AND p.corporation_id = (SELECT corporation_id FROM public.profiles WHERE id = c.parent_user_id))
);

-- communications table
CREATE TABLE public.communications (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    sender_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    recipient_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    daycare_provider_id uuid REFERENCES public.daycare_providers(id) ON DELETE CASCADE NOT NULL,
    child_id uuid REFERENCES public.children(id) ON DELETE CASCADE,
    message_content text NOT NULL,
    timestamp timestamp with time zone DEFAULT now() NOT NULL,
    is_read boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);
COMMENT ON TABLE public.communications IS 'Stores messages between employees and daycare providers.';

-- RLS for communications
ALTER TABLE public.communications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own communications" ON public.communications FOR ALL USING (
  sender_id = auth.uid() OR recipient_id = auth.uid()
);
CREATE POLICY "Provider admins can view communications for their daycare" ON public.communications FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'provider_admin' AND daycare_provider_id = public.communications.daycare_provider_id)
);
CREATE POLICY "Corporate admins can view communications in their corporation" ON public.communications FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.profiles p_admin
          WHERE p_admin.id = auth.uid()
            AND p_admin.role = 'corporate_admin'
            AND (p_admin.corporation_id = (SELECT corporation_id FROM public.profiles p_sender WHERE p_sender.id = public.communications.sender_id)
                 OR p_admin.corporation_id = (SELECT corporation_id FROM public.profiles p_recipient WHERE p_recipient.id = public.communications.recipient_id)
                ))
);

-- Set up trigger for new user profiles
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, first_name, last_name, role)
  VALUES (NEW.id, NEW.email, '', '', 'employee'); -- Default to employee role
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Enable `auth.users` to trigger `public.handle_new_user()` function
ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;
