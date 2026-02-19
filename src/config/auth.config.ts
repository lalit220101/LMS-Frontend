/**
 * Authentication Configuration
 * Controls which authentication methods are enabled and the default method
 */

export type AuthMethod = 'phone' | 'email';

export interface AuthConfig {
    enablePhone: boolean;
    enableEmail: boolean;
    defaultMethod: AuthMethod;
}

/**
 * Get authentication configuration from environment variables
 */
export const getAuthConfig = (): AuthConfig => {
    const rawEnablePhone = import.meta.env.VITE_AUTH_ENABLE_PHONE;
    const rawEnableEmail = import.meta.env.VITE_AUTH_ENABLE_EMAIL;
    const rawDefaultMethod = import.meta.env.VITE_AUTH_DEFAULT_METHOD;

    const enablePhone = rawEnablePhone === 'true';
    const enableEmail = rawEnableEmail === 'true';
    let defaultMethod = (rawDefaultMethod || 'phone') as AuthMethod;

    // Log the configuration for debugging
    // console.log('🔐 Auth Config:', {
    //     enablePhone,
    //     enableEmail,
    //     defaultMethod,
    //     raw: { rawEnablePhone, rawEnableEmail, rawDefaultMethod }
    // });

    // Validate: At least one method must be enabled
    if (!enablePhone && !enableEmail) {
        console.warn('⚠️ No authentication method enabled. Defaulting to email authentication.');
        return {
            enablePhone: false,
            enableEmail: true,
            defaultMethod: 'email',
        };
    }

    // Validate: Default method must be enabled
    if (defaultMethod === 'phone' && !enablePhone) {
        if (enableEmail) {
            console.log('⚠️ Phone auth disabled, switching default to email.');
            defaultMethod = 'email';
        }
    } else if (defaultMethod === 'email' && !enableEmail) {
        if (enablePhone) {
            console.log('⚠️ Email auth disabled, switching default to phone.');
            defaultMethod = 'phone';
        }
    }

    return {
        enablePhone,
        enableEmail,
        defaultMethod,
    };
};

/**
 * Check if both authentication methods are enabled
 */
export const isBothAuthMethodsEnabled = (): boolean => {
    const config = getAuthConfig();
    return config.enablePhone && config.enableEmail;
};

/**
 * Check if only one authentication method is enabled
 */
export const isSingleAuthMethod = (): boolean => {
    return !isBothAuthMethodsEnabled();
};
