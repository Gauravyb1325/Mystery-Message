import { resend } from '@/lib/resend';
import VerificationEmail from '../../emails/verificationEmail';
import { ApiResponse } from '@/types/ApiResponse';

export async function sendVerificationEmail(
    email: string,
    username: string,
    verifyCode: string,
): Promise<ApiResponse> {
    try {
        const { data, error } = await resend.emails.send({
            from: 'onboarding@resend.dev',
            to: email,
            subject: 'Mystry Message | Verification Code',
            react: VerificationEmail({ username, otp: verifyCode }),
        });

        if (error) {
            console.error('Resend API Error:', error);
            return { success: false, message: error.message };
        }

        return { success: true, message: 'Verification email sent successfully' };
    } catch (EmailError) {
        console.error('Error sending verification email', EmailError);
        return { success: false, message: 'Failed to send verifaction email' };
    }
}
