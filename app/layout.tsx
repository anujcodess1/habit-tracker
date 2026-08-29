import type { Metadata, Viewport } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/theme-provider';
import { AuthProvider } from '@/components/providers/auth-provider';
import { Toaster } from 'sonner';

export const metadata: Metadata = {
  title: {
    default: 'HabitFlow - Build Better Habits, One Day at a Time',
    template: '%s | HabitFlow',
  },
  description:
    'A modern, full-stack habit tracking SaaS web application with real-time streaks, detailed visual analytics, smart scheduling, and dark mode.',
  keywords: [
    'habit tracker',
    'streak tracker',
    'productivity SaaS',
    'habit analytics',
    'daily goals',
    'self improvement',
  ],
  authors: [{ name: 'HabitFlow Team' }],
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#090d16' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

const extensionAttributeCleanerScript = `
  (function() {
    try {
      function cleanNode(node) {
        if (!node || !node.attributes) return;
        var attrs = Array.from(node.attributes);
        for (var i = 0; i < attrs.length; i++) {
          var attrName = attrs[i].name;
          if (attrName.startsWith('bis_') || attrName.startsWith('__processed_')) {
            node.removeAttribute(attrName);
          }
        }
      }

      var observer = new MutationObserver(function(mutations) {
        for (var i = 0; i < mutations.length; i++) {
          var m = mutations[i];
          if (m.type === 'attributes') {
            cleanNode(m.target);
          } else if (m.type === 'childList') {
            for (var j = 0; j < m.addedNodes.length; j++) {
              var el = m.addedNodes[j];
              if (el.nodeType === 1) {
                cleanNode(el);
                var descendants = el.querySelectorAll ? el.querySelectorAll('*') : [];
                for (var k = 0; k < descendants.length; k++) {
                  cleanNode(descendants[k]);
                }
              }
            }
          }
        }
      });

      if (document.documentElement) {
        observer.observe(document.documentElement, {
          attributes: true,
          childList: true,
          subtree: true,
          attributeFilter: ['bis_skin_checked', 'bis_register', 'bis_size', 'bis_id']
        });
      }
    } catch (e) {}
  })();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: extensionAttributeCleanerScript }}
        />
      </head>
      <body
        className="min-h-screen bg-slate-50 text-slate-900 antialiased dark:bg-[#0b0f19] dark:text-slate-100 selection:bg-indigo-500 selection:text-white"
        suppressHydrationWarning
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>
            {children}
            <Toaster
              position="top-right"
              closeButton
              theme="system"
            />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
