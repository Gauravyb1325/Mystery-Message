'use client';

import { Mail } from 'lucide-react'; // Assuming you have an icon for messages
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Autoplay from 'embla-carousel-autoplay';
import messages from '@/messages.json';

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from '@/components/ui/carousel';
import { useRef } from 'react';

export default function Home() {
  const plugin = useRef(Autoplay({ delay: 2000, stopOnInteraction: false }));

  return (
    <div className="flex flex-col flex-1 bg-gray-800">
      {/* Main content */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 md:px-24 py-12 text-white">
        <section className="text-center mb-8 md:mb-12">
          <h1 className="text-3xl md:text-5xl font-bold">
            Dive into the World of Anonymous Feedback
          </h1>
          <p className="mt-3 md:mt-4 text-base md:text-lg">
            True Feedback - Where your identity remains a secret.
          </p>
        </section>

        <div className="w-full flex justify-center px-14 my-8">
          <Carousel
            plugins={[plugin.current]}
            opts={{ loop: true }}
            className="w-1/2"
          >
            <CarouselContent>
              {messages.map((message, index) => (
                <CarouselItem key={index} style={{ flex: '0 0 100%' }}>
                  <Card className="h-full border border-border shadow-md">
                    <CardHeader>
                      <CardTitle className="text-xl font-bold">{message.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col items-start space-y-4">
                      <Mail className="text-primary" size={24} />
                      <div>
                        <p className="text-lg">{message.content}</p>
                        <p className="text-sm text-muted-foreground mt-2">{message.received}</p>
                      </div>
                    </CardContent>
                  </Card>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center p-4 md:p-6 bg-gray-900 text-white">
        © 2026 True Feedback. All rights reserved.
      </footer>
    </div>
  );
}