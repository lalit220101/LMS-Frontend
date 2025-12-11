import { apiClient } from '../client';
import type { ApiResponse } from '../client';
import { API_ENDPOINTS } from '../endpoints';
import axios from 'axios';

// External OTP API base URL
const OTP_API_URL = import.meta.env.VITE_OTP_API_URL || 'https://dev-api.acceleratorx.org/api/otp';

// Backend login payload structure
export interface CustomerLoginPayload {
  CallingCode: number | string;
  Mobile: string;
}

// Backend login response structure
export interface CustomerLoginResponse {
  CustId: number;
  Bearer: string;
}

// Backend customer details response (from API)
export interface CustomerDetailsResponse {
  CustId: bigint | number;
  FirstName: string;
  LastName: string;
  Email: string;
  Mobile: string;
  DOB: string;
  ProfilePicture: string | null;
  Role: string;
  Active: boolean;
  Batches: Array<{
    Id: string;
    Course: string;
  }>;
}

// Frontend auth info structure
export interface AuthInfo {
  custId: number;
  role: string;
  email: string;
  batches: Array<{ Id: string; Course: string }>;
  phone: string;
  lastName: string;
  firstName: string;
  dob: Date | null;
  profileImageSrc: string | null;
  name: string;
  isActive: boolean;
}

export const authService = {
  /**
   * Step 1: Send OTP to phone number
   * External API: POST https://dev-api.acceleratorx.org/api/otp/send
   */
  async sendOTP(countryCode: string, phone: string): Promise<ApiResponse<{ message: string }>> {
    console.log('📱 Auth Service: sendOTP called', { countryCode, phone });
    
    try {
      const response = await axios.post(`${OTP_API_URL}/send`, {
        phoneNumber: countryCode + phone,
      });
      
      console.log('📱 Auth Service: sendOTP response', response.data);
      
      return {
        success: true,
        payload: response.data,
      };
    } catch (error) {
      console.error('📱 Auth Service: sendOTP error', error);
      if (axios.isAxiosError(error)) {
        return {
          success: false,
          errorMessage: error.response?.data?.message || 'Failed to send OTP',
        };
      }
      return {
        success: false,
        errorMessage: 'Failed to send OTP',
      };
    }
  },

  /**
   * Step 2: Verify OTP
   * External API: POST https://dev-api.acceleratorx.org/api/otp/verify
   */
  async verifyOTP(countryCode: string, phone: string, otp: string): Promise<ApiResponse<{ message: string }>> {
    console.log('🔐 Auth Service: verifyOTP called', { countryCode, phone, otp: '***' });
    
    try {
      const response = await axios.post(`${OTP_API_URL}/verify`, {
        phoneNumber: countryCode + phone,
        otpCode: otp,
      });
      
      console.log('🔐 Auth Service: verifyOTP response', response.data);
      
      // Check for successful verification
      if (response.data?.message === 'OTP verified successfully') {
        return {
          success: true,
          payload: response.data,
        };
      }
      
      return {
        success: false,
        errorMessage: response.data?.message || 'OTP verification failed',
      };
    } catch (error) {
      console.error('🔐 Auth Service: verifyOTP error', error);
      if (axios.isAxiosError(error)) {
        return {
          success: false,
          errorMessage: error.response?.data?.message || 'OTP verification failed',
        };
      }
      return {
        success: false,
        errorMessage: 'OTP verification failed',
      };
    }
  },

  /**
   * Step 3: Authenticate with backend after OTP verified
   * Backend: POST /auth/customer/
   * Returns: { CustId: bigint, Bearer: string } directly (not wrapped)
   */
  async authenticateCustomer(callingCode: string, mobile: string): Promise<ApiResponse<CustomerLoginResponse>> {
    console.log('🎫 Auth Service: authenticateCustomer called', { callingCode, mobile });
    
    const payload: CustomerLoginPayload = {
      CallingCode: parseInt(callingCode), // Convert to number
      Mobile: mobile,
    };
    
    const response = await apiClient.post<CustomerLoginResponse>(
      API_ENDPOINTS.AUTH.CUSTOMER_LOGIN, 
      payload
    );
    
    console.log('🎫 Auth Service: authenticateCustomer raw response', response.data);
    
    // Check if response has the expected fields
    if (!response.data || typeof response.data !== 'object') {
      return {
        success: false,
        errorMessage: 'Invalid response from server',
      };
    }

    // The response is the auth data directly
    const authData = response.data;
    
    console.log('🎫 Auth Service: authenticateCustomer parsed', authData);
    
    return {
      success: true,
      payload: authData,
    };
  },

  /**
   * Step 4: Get customer details by CustId
   * Backend: GET /Customer/Details/{custId}
   * Returns: CustomerDetailsResponse directly (not wrapped)
   */
  async getCustomerDetails(custId: number): Promise<ApiResponse<AuthInfo>> {
    console.log('👤 Auth Service: getCustomerDetails called', { custId });
    
    const response = await apiClient.get<CustomerDetailsResponse>(
      API_ENDPOINTS.CUSTOMER.DETAILS(custId)
    );
    
    console.log('👤 Auth Service: getCustomerDetails raw response', response.data);
    
    // The response is the customer data directly
    const data = response.data;
    
    if (!data || !data.CustId) {
      return {
        success: false,
        errorMessage: 'Customer details not found',
      };
    }
    
    console.log('👤 Auth Service: getCustomerDetails parsed', data);
    
    // Transform to frontend AuthInfo type
    const authInfo: AuthInfo = {
      custId: Number(data.CustId),
      firstName: data.FirstName || '',
      lastName: data.LastName || '',
      name: ((data.FirstName || '') + ' ' + (data.LastName || '')).trim(),
      email: data.Email || '',
      phone: data.Mobile || '',
      profileImageSrc: data.ProfilePicture,
      dob: data.DOB ? new Date(data.DOB) : null,
      role: data.Role || 'customer',
      isActive: data.Active !== false,
      batches: data.Batches || [],
    };
    
    return {
      success: true,
      payload: authInfo,
    };
  },

  /**
   * Customer Logout
   * Backend: PATCH /auth/customer/
   */
  async customerLogout(custId: number): Promise<ApiResponse<null>> {
    console.log('🚪 Auth Service: customerLogout called', { custId });
    
    await apiClient.patch(API_ENDPOINTS.AUTH.CUSTOMER_LOGIN, { CustId: custId });
    
    return {
      success: true,
      payload: null,
    };
  },

  /**
   * Validate session
   * Backend: GET /session/validate/
   */
  async validateSession(): Promise<ApiResponse<{ valid: boolean }>> {
    console.log('🔐 Auth Service: validateSession called');
    
    const response = await apiClient.get(API_ENDPOINTS.AUTH.VALIDATE);
    
    console.log('🔐 Auth Service: validateSession response', response.data);
    
    return {
      success: true,
      payload: response.data,
    };
  },

  /**
   * Mentor Login
   * Backend: POST /auth/mentor/
   */
  async mentorLogin(email: string, password: string): Promise<ApiResponse<{ MentorId: number; Bearer: string }>> {
    console.log('👨‍🏫 Auth Service: mentorLogin called', { email });
    
    const response = await apiClient.post(API_ENDPOINTS.AUTH.MENTOR_LOGIN, { email, password });
    
    console.log('👨‍🏫 Auth Service: mentorLogin response', response.data);
    
    return {
      success: true,
      payload: response.data,
    };
  },
};
