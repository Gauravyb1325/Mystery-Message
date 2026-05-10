'use client';

import MessageCard from '@/components/MessageCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Message } from '@/model/User';
import { acceptMessageSchema } from '@/schemas/acceptMessageSchema';
import { ApiResponse } from '@/types/ApiResponse';
import { zodResolver } from '@hookform/resolvers/zod';
import axios, { AxiosError } from 'axios';
import { Loader2, RefreshCcw } from 'lucide-react';
import { User } from 'next-auth';
import { useSession } from 'next-auth/react';
import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

const Page = () => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isSwitchLoading, setIsSwitchLoading] = useState(false);

    const handleDeleteMessage = (messageId: string) => {
        setMessages(messages.filter((message) => String(message._id) !== messageId));
    };

    const { data: session } = useSession();

    const form = useForm({
        resolver: zodResolver(acceptMessageSchema),
        defaultValues: {
            acceptMessages: false,
        },
    });

    const { register, watch, setValue } = form;

    const acceptMessages = watch('acceptMessages');

    const fetchAcceptMessage = useCallback(async () => {
        setIsSwitchLoading(true);

        try {
            const response = await axios.get<ApiResponse>('/api/accept-messages');
            setValue('acceptMessages', response.data.isAcceptingMessage ?? false);
        } catch (error) {
            const axiosError = error as AxiosError<ApiResponse>;
            toast.error('Error', {
                description:
                    axiosError.response?.data.message || 'Failed to fetch message settings',
            });
        } finally {
            setIsSwitchLoading(false);
        }
    }, [setValue]);

    const fetchMessages = useCallback(
        async (refresh: boolean = false) => {
            setIsLoading(true);
            setIsSwitchLoading(false);

            try {
                const response = await axios.get<ApiResponse>('/api/get-messages');
                setMessages(response.data.messages || []);

                if (refresh) {
                    toast.success('Refreshed Messages', {
                        description: 'Showing Latest messages',
                    });
                }
            } catch (error) {
                const axiosError = error as AxiosError<ApiResponse>;
                toast.error('Error', {
                    description:
                        axiosError.response?.data.message || 'Failed to fetch messages',
                });
            } finally {
                setIsLoading(false);
                setIsSwitchLoading(false);
            }
        },
        [setIsLoading, setMessages],
    );

    useEffect(() => {
        if (!session || !session.user) return;

        fetchAcceptMessage();
        fetchMessages();
    }, [session, setValue, fetchAcceptMessage, fetchMessages]);

    // handle switch change
    const handleSwitchChange = async () => {
        try {
            const response = await axios.post<ApiResponse>('/api/accept-messages', {
                acceptMessages: !acceptMessages,
            });
            setValue('acceptMessages', !acceptMessages);

            toast.success(response.data.message, {
                description:
                    'Receiving messages is now ' + (!acceptMessages ? 'Enabled' : 'Disabled'),
            });
        } catch (error) {
            const axiosError = error as AxiosError<ApiResponse>;
            toast.error('Error', {
                description:
                    axiosError.response?.data.message || 'Failed to fetch message settings',
            });
        }
    };

    if (!session || !session.user) {
        return <div>Please Login</div>;
    }

    const {username} = session?.user as User;
    // need more research to get the base URL
    const baseUrl = `${window.location.protocol}//${window.location.host}`;
    const profileUrl = `${baseUrl}/u/${username}`;

    const copyToClipboard = () => {
        navigator.clipboard.writeText(profileUrl);
        toast.success('URL Copied', {
            description: "Profile URL has been copied to clipboard"
        });
    };

    return (
        <div className="flex-1 min-h-screen bg-gray-800 pt-12 px-4 md:px-8">
            <div className="mx-auto p-6 md:p-8 bg-white rounded-lg shadow-lg w-full max-w-6xl">
                <h1 className="text-4xl font-bold mb-6 text-gray-900">User Dashboard</h1>

                <div className="mb-6">
                    <h2 className="text-lg font-semibold mb-2 text-gray-800">Copy Your Unique Link</h2>
                    <div className="flex items-center space-x-2">
                        <Input
                            type="text"
                            value={profileUrl}
                            disabled
                            className="w-full bg-gray-50 text-gray-800"
                        />
                        <Button onClick={copyToClipboard} className="px-6">Copy</Button>
                    </div>
                </div>

            <div className="mb-6 flex items-center space-x-2">
                <Label htmlFor="accept-messages" className="text-gray-800 font-medium text-lg cursor-pointer">
                    Accept Messages
                </Label>
                <Switch
                    id="accept-messages"
                    checked={acceptMessages}
                    onCheckedChange={handleSwitchChange}
                    disabled={isSwitchLoading}
                />
            </div>
            <Separator />

            <Button
                className="mt-4"
                variant="outline"
                onClick={(e) => {
                    e.preventDefault();
                    fetchMessages(true);
                }}
            >
                {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                    <RefreshCcw className="h-4 w-4" />
                )}
            </Button>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
                {messages.length > 0 ? (
                    messages.map((message, index) => (
                        <MessageCard
                            key={String(message._id)}
                            message={message}
                            onMessageDelete={handleDeleteMessage}
                        />
                    ))
                ) : (
                    <p>No messages to display.</p>
                )}
            </div>
        </div>
        </div>
    );
};

export default Page;