'use client';

import PasswordSignIn from '@/components/auth-ui/PasswordSignIn';
import EmailSignIn from '@/components/auth-ui/EmailSignIn';
import Separator from '@/components/auth-ui/Separator';
import OauthSignIn from '@/components/auth-ui/OauthSignIn';
import ForgotPassword from '@/components/auth-ui/ForgotPassword';
import UpdatePassword from '@/components/auth-ui/UpdatePassword';
import SignUp from '@/components/auth-ui/Signup';

export default function AuthUI(props: any) {
  return (
    <div className="my-auto mb-auto mt-4 flex flex-col md:mt-8 md:max-w-full lg:max-w-[420px] h-full">
      <div className="flex flex-row items-center">
        <img
          src="/logo_svg/Raptor_Logo.svg"
          alt="Logo"
          className="w-10 mb-2 block lg:hidden"
        />
        <p className="text-[32px] font-bold text-zinc-950 dark:text-white">
          {props.viewProp === 'signup'
            ? 'Sign Up'
            : props.viewProp === 'forgot_password'
              ? 'Forgot Password'
              : props.viewProp === 'update_password'
                ? 'Update Password'
                : props.viewProp === 'email_signin'
                  ? 'Email Sign In'
                  : 'Sign In'}
        </p>
      </div>
      <p className="block mt-3 lg:hidden text-zinc-950 dark:text-zinc-400 font-bold">
        Finger Admin Dashboard
      </p>
      <p className="mb-2.5 mt-0 font-normal text-zinc-950 dark:text-zinc-400">
        {props.viewProp === 'signup'
          ? 'Enter your email and password to sign up!'
          : props.viewProp === 'forgot_password'
            ? 'Enter your email to get a passoword reset link!'
            : props.viewProp === 'update_password'
              ? 'Choose a new password for your account!'
              : props.viewProp === 'email_signin'
                ? 'Enter your email to get a magic link!'
                : 'Enter your email and password to sign in!'}
      </p>
      {/* {props.viewProp !== 'update_password' &&
        props.viewProp !== 'signup' &&
        props.allowOauth && (
          <>
            <OauthSignIn />
            <Separator />
          </>
        )} */}
      {props.viewProp === 'password_signin' && (
        <PasswordSignIn
          allowEmail={props.allowEmail}
          redirectMethod={props.redirectMethod}
        />
      )}
      {props.viewProp === 'email_signin' && (
        <EmailSignIn
          allowPassword={props.allowPassword}
          redirectMethod={props.redirectMethod}
          disableButton={props.disableButton}
        />
      )}
      {props.viewProp === 'forgot_password' && (
        <ForgotPassword
          allowEmail={props.allowEmail}
          redirectMethod={props.redirectMethod}
          disableButton={props.disableButton}
        />
      )}
      {props.viewProp === 'update_password' && (
        <UpdatePassword redirectMethod={props.redirectMethod} />
      )}
      {props.viewProp === 'signup' && (
        <SignUp
          allowEmail={props.allowEmail}
          redirectMethod={props.redirectMethod}
        />
      )}

      <div className='block md:hidden pt-10'>
        <p className="mb-0 pb-4 w-[400px] items-center justify-center rounded-md text-left text-sm font-bold">
          Tailored for your business, offering intuitive design and seamless
          usability, and simplify your operations with just a touch.
        </p>
        <p className="mb-5 pb-24 w-[400px] rounded-md text-left text-sm font-bold">
          Need an account? Contact us now!
        </p>
      </div>
    </div>
  );
}
