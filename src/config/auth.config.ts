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
    const enablePhone = import.meta.env.VITE_AUTH_ENABLE_PHONE === 'true';
    const enableEmail = import.meta.env.VITE_AUTH_ENABLE_EMAIL === 'true';
    const defaultMethod = (import.meta.env.VITE_AUTH_DEFAULT_METHOD || 'phone') as AuthMethod;

    // Validate: At least one method must be enabled
    if (!enablePhone && !enableEmail) {
        console.warn('⚠️ No authentication method enabled. Defaulting to phone authentication.');
        return {
            enablePhone: true,
            enableEmail: false,
            defaultMethod: 'phone',
        };
    }

    // Validate: Default method must be enabled
    if (defaultMethod === 'phone' && !enablePhone) {
        console.warn('⚠️ Default auth method is phone but phone auth is disabled. Switching to email.');
        return {
            enablePhone,
            enableEmail,
            defaultMethod: 'email',
        };
    }

    if (defaultMethod === 'email' && !enableEmail) {
        console.warn('⚠️ Default auth method is email but email auth is disabled. Switching to phone.');
        return {
            enablePhone,
            enableEmail,
            defaultMethod: 'phone',
        };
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
