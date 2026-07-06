"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { useState, useEffect } from "react";
import {
  Moon, Sun, ArrowRight, Shield, Zap,
  Globe, TrendingUp, CheckCircle, Star
} from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function LandingPage() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const features = [
    {
      icon: <Globe className="w-6 h-6" />,
      title: "Real USD Virtual Account",
      description:
        "Get a US bank account number and routing number. Share with Amazon KDP, Upwork, Fiverr and receive payments directly.",
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: "Fast African Payouts",
      description:
        "Withdraw to GTBank, Zenith, Access, Kuda, Opay and 27 other Nigerian banks. Chipper Cash delivers in minutes.",
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: "Best FX Rates",
      description:
        "Convert USD to NGN, GHS, KES at competitive rates. Our AI picks the provider with the best rate automatically.",
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Bank-Grade Security",
      description:
        "JWT authentication, rate limiting, encrypted storage, and full audit trail on every transaction.",
    },
  ];

  const stats = [
    { value: "₦1,595", label: "USD/NGN Rate Today" },
    { value: "8+", label: "Payment Providers" },
    { value: "12", label: "African Countries" },
    { value: "<30min", label: "Average Payout Time" },
  ];

  const steps = [
    { step: "01", title: "Create Account", description: "Sign up in 2 minutes with your email" },
    { step: "02", title: "Get USD Account", description: "Receive your US routing and account number instantly" },
    { step: "03", title: "Share Details", description: "Add to Amazon KDP, Upwork, Fiverr payment settings" },
    { step: "04", title: "Withdraw Locally", description: "Send money to your Nigerian or African bank" },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">P</span>
              </div>
              <span className="font-bold text-xl text-foreground">PayFlow</span>
            </div>

            <div className="hidden md:flex items-center gap-8">
              <Link href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Features
              </Link>
              <Link href="#how-it-works" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                How it Works
              </Link>
              <Link href="#pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Pricing
              </Link>
            </div>

            <div className="flex items-center gap-3">
              {mounted && (
                <button
                  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                  className="p-2 rounded-lg hover:bg-accent transition-colors"
                >
                  {theme === "dark" ? (
                    <Sun className="w-4 h-4" />
                  ) : (
                    <Moon className="w-4 h-4" />
                  )}
                </button>
              )}
              <Link href="/login">
                <Button variant="ghost" size="sm">Sign In</Button>
              </Link>
              <Link href="/register">
                <Button size="sm">Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-accent text-accent-foreground rounded-full px-4 py-2 text-sm font-medium mb-8">
            <Star className="w-4 h-4" />
            Built for African creators and freelancers
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold text-foreground leading-tight mb-6">
            Your USD Account
            <span className="text-primary block">For Africa</span>
          </h1>

          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Receive payments from Amazon KDP, Upwork, Fiverr and any global client.
            Withdraw to your Nigerian or African bank in minutes — not days.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link href="/register">
              <Button size="lg" className="w-full sm:w-auto gap-2">
                Open Free Account
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="#how-it-works">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                See How It Works
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {stats.map((stat, i) => (
              <div
                key={i}
                className="bg-card border border-border rounded-xl p-6 text-center"
              >
                <div className="text-2xl sm:text-3xl font-bold text-primary mb-1">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-4 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
              Everything you need to get paid globally
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              We handle the complexity of cross-border payments so you can
              focus on your work.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, i) => (
              <div
                key={i}
                className="bg-card border border-border rounded-xl p-6 hover:border-primary/40 hover:shadow-md transition-all duration-200"
              >
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center mb-4">
                  {feature.icon}
                </div>
                <h3 className="font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
              Start receiving USD in 4 steps
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, i) => (
              <div key={i} className="relative text-center">
                <div className="w-16 h-16 bg-primary text-primary-foreground rounded-2xl flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                  {step.step}
                </div>
                {i < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-[60%] w-full h-0.5 bg-border" />
                )}
                <h3 className="font-semibold text-foreground mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Supported banks */}
      <section className="py-20 px-4 bg-muted/30">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            Withdraw to any Nigerian bank
          </h2>
          <p className="text-muted-foreground mb-12">
            Including fintech banks your customers love
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {[
              "GTBank", "Zenith Bank", "Access Bank", "First Bank",
              "UBA", "Kuda Bank", "Opay", "Moniepoint", "Palmpay",
              "Fidelity", "Sterling", "Union Bank", "Wema Bank", "Stanbic"
            ].map((bank) => (
              <span
                key={bank}
                className="px-4 py-2 bg-card border border-border rounded-full text-sm text-foreground hover:border-primary/40 transition-colors"
              >
                {bank}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="bg-primary rounded-2xl p-12">
            <h2 className="text-3xl font-bold text-primary-foreground mb-4">
              Ready to get paid in USD?
            </h2>
            <p className="text-primary-foreground/80 mb-8 text-lg">
              Join African creators and freelancers who receive global payments
              with PayFlow.
            </p>
            <Link href="/register">
              <Button
                variant="secondary"
                size="lg"
                className="gap-2 bg-white text-primary hover:bg-white/90"
              >
                Create Free Account
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xs">P</span>
              </div>
              <span className="font-bold text-foreground">PayFlow</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2026 PayFlow. Built for African creators.
            </p>
            <div className="flex items-center gap-6">
              <Link href="#" className="text-sm text-muted-foreground hover:text-foreground">Privacy</Link>
              <Link href="#" className="text-sm text-muted-foreground hover:text-foreground">Terms</Link>
              <Link href="#" className="text-sm text-muted-foreground hover:text-foreground">Support</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}