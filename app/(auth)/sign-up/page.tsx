import React from "react";
import SignUpForm from "./_component/signUpForm";
import { ModeToggle } from "@/components/toggleDarkMode";

export default function Page() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <ModeToggle />
        <SignUpForm />
      </div>
    </div>
  );
}
