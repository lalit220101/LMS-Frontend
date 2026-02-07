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

    try {
      const response = await axios.post(`${OTP_API_URL}/send`, {
        phoneNumber: countryCode + phone,
      });

      return {
        success: true,
        payload: response.data,
      };
    } catch (error) {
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

    try {
      const response = await axios.post(`${OTP_API_URL}/verify`, {
        phoneNumber: countryCode + phone,
        otpCode: otp,
      });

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
    const payload: CustomerLoginPayload = {
      CallingCode: parseInt(callingCode), // Convert to number
      Mobile: mobile,
    };

    const response = await apiClient.post<CustomerLoginResponse>(
      API_ENDPOINTS.AUTH.CUSTOMER_LOGIN,
      payload
    );

    // Check if response has the expected fields
    if (!response.data || typeof response.data !== 'object') {
      return {
        success: false,
        errorMessage: 'Invalid response from server',
      };
    }

    // The response is the auth data directly
    const authData = response.data;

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

    const response = await apiClient.get<CustomerDetailsResponse>(
      API_ENDPOINTS.CUSTOMER.DETAILS(custId)
    );

    // The response is the customer data directly
    const data = response.data;

    if (!data || !data.CustId) {
      return {
        success: false,
        errorMessage: 'Customer details not found',
      };
    }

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

    const response = await apiClient.get(API_ENDPOINTS.AUTH.VALIDATE);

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

    const response = await apiClient.post(API_ENDPOINTS.AUTH.MENTOR_LOGIN, { email, password });

    return {
      success: true,
      payload: response.data,
    };
  },

  /**
   * Get list of universities for login dropdown
   * Backend: GET /Organisation/Universities/
   */
  async getUniversities(): Promise<ApiResponse<Array<{
    Id: string;
    Code: string;
    Name: string;
    Logo: string | null;
  }>>> {
    try {
      const response = await apiClient.get(API_ENDPOINTS.AUTH.UNIVERSITIES);

      return {
        success: true,
        payload: response.data || [],
      };
    } catch (error) {
      console.error('🏫 Error fetching universities:', error);
      return {
        success: false,
        errorMessage: 'Failed to fetch universities',
        payload: [],
      };
    }
  },

  /**
   * Authenticate with university context
   * Backend: POST /auth/university/
   */
  async authenticateWithUniversity(
    callingCode: string,
    mobile: string,
    universityCode: string
  ): Promise<ApiResponse<{
    CustId: number;
    Bearer: string;
    universityContext: {
      universityId: string;
      universityName: string;
      universityCode: string;
      enrollmentNumber?: string;
      department?: string;
    };
  }>> {
    const payload = {
      CallingCode: parseInt(callingCode),
      Mobile: mobile,
      universityCode,
    };

    const response = await apiClient.post(
      API_ENDPOINTS.AUTH.UNIVERSITY_LOGIN,
      payload
    );

    if (!response.data || typeof response.data !== 'object') {
      return {
        success: false,
        errorMessage: 'Invalid response from server',
      };
    }

    return {
      success: true,
      payload: response.data,
    };
  },

  /**
   * Email Authentication: Send OTP to email
   * Backend: POST /auth/email/send-otp
   */
  async sendEmailOTP(email: string): Promise<ApiResponse<{ message: string }>> {
    try {
      const response = await apiClient.post(
        API_ENDPOINTS.AUTH.EMAIL_SEND_OTP,
        { email }
      );

      return {
        success: true,
        payload: response.data,
      };
    } catch (error) {
      return {
        success: false,
        errorMessage: 'Failed to send OTP to email',
      };
    }
  },

  /**
   * Email Authentication: Verify OTP
   * Backend: POST /auth/email/verify-otp
   */
  async verifyEmailOTP(email: string, otp: string): Promise<ApiResponse<{ message: string }>> {
    try {
      const response = await apiClient.post(
        API_ENDPOINTS.AUTH.EMAIL_VERIFY_OTP,
        { email, otp }
      );

      return {
        success: true,
        payload: response.data,
      };
    } catch (error) {
      return {
        success: false,
        errorMessage: 'OTP verification failed',
      };
    }
  },

  /**
   * Email Authentication: Complete login after OTP verification
   * Backend: POST /auth/email/login
   * Returns: { CustId: bigint, Bearer: string } directly
   */
  async authenticateCustomerByEmail(email: string): Promise<ApiResponse<CustomerLoginResponse>> {
    try {
      const response = await apiClient.post<CustomerLoginResponse>(
        API_ENDPOINTS.AUTH.EMAIL_LOGIN,
        { email }
      );

      if (!response.data || typeof response.data !== 'object') {
        return {
          success: false,
          errorMessage: 'Invalid response from server',
        };
      }

      return {
        success: true,
        payload: response.data,
      };
    } catch (error) {
      return {
        success: false,
        errorMessage: 'Email authentication failed',
      };
    }
  },
};
