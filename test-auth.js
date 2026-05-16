const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

async function testSignup() {
  const email = `test_student_${Math.floor(Math.random() * 1000)}@gmail.com`;
  const password = 'Password123!';
  const name = 'Test Rohit';

  console.log(`--- Testing Signup for: ${email} ---`);

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name: name, // This goes into raw_user_meta_data for our trigger
      },
    },
  });

  if (error) {
    console.error('❌ Signup failed:', error.message);
    return;
  }

  console.log('✅ User created in auth.users!');
  console.log('User ID:', data.user.id);
  
  console.log('\n--- Checking profiles table (via Service Role) ---');
  
  // Now let's use the service role client to see if the trigger worked
  const supabaseAdmin = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  // Wait a second for the trigger to finish
  await new Promise(resolve => setTimeout(resolve, 1500));

  const { data: profile, error: profileError } = await supabaseAdmin
    .from('profiles')
    .select('*')
    .eq('id', data.user.id)
    .single();

  if (profileError) {
    console.error('❌ Profile not found in database:', profileError.message);
  } else {
    console.log('🚀 SUCCESS! Profile row found:');
    console.log(JSON.stringify(profile, null, 2));
  }
}

testSignup();
