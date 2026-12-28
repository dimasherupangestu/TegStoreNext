/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { API } from '../../../libs/axios';
import useAuthStore from '../../../store/useAuthStore';
import { useLoginValidation } from './useLoginValidation';
import { useAsyncAction } from '../../../hooks/useAsyncAction';

export const useLogin = (adminOnly = false) => {
  const [show, setShow] = useState(false);
  const [isEmailValid, setIsEmailValid] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isEmailEditable, setIsEmailEditable] = useState(false);
  const { control, handleSubmit } = useLoginValidation(!isEmailValid);
  const navigate = useNavigate();
  const setToken = useAuthStore((state) => state.setToken);
  const setUser = useAuthStore((state) => state.setUser);
  const { isLoading, run } = useAsyncAction();

  const handleClick = () => setShow(!show);

  const onSubmitEmail = (data: any) =>
    run(async () => {
      try {
        const response = await API.post('/users/verify-email', { email: data.email });
        if (response.status === 200) {
          setIsEmailValid(true);
          setIsPasswordVisible(true);
          setIsEmailEditable(false);
        }
      } catch (error: any) {
        toast.error("Email not registered");
      }
    });

  const onSubmitPassword = (data: any) =>
    run(async () => {
      try {
        const response = await API.post(adminOnly ? '/admin/login' : '/users/login', { email: data.email, password: data.password });
        if (response.status === 200) {
          setToken(response.data.data.token);
          setUser(response.data.data);
          navigate(adminOnly ? '/admin' : '/');
        } else {
          toast.error("Login failed");
        }
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Email or password is wrong");
      }
    });

  return {
    show,
    isLoading,
    isEmailValid,
    isPasswordVisible,
    isEmailEditable,
    control,
    handleSubmit,
    handleClick,
    setIsEmailEditable,
    setIsEmailValid,
    onSubmitEmail,
    onSubmitPassword,
  };
};
