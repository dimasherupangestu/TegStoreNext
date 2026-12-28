import { useState, useEffect, useRef } from "react";
import useAuthStore from "../../../store/useAuthStore";
import { APIWithToken } from "../../../libs/axios";
import { toast } from "react-toastify";
import axios from "axios";
import { useAsyncAction } from "../../../hooks/useAsyncAction";

interface UpdateUserRequest {
  full_name?: string;
  password?: string;
  phone_number?: string | number;
  photo_profile?: string | File;
  street?: string;
  city?: string;
  country?: string;
  province?: string;
  postal_code?: string;
  email?: string;
}

const useEditProfile = () => {
  const { user, setUser } = useAuthStore();
  const { isLoading, run } = useAsyncAction();
  const [data, setData] = useState<UpdateUserRequest>({
    full_name: user?.full_name,
    phone_number: user?.phone_number,
    photo_profile: user?.photo_profile,
    street: user?.street,
    city: user?.city,
    country: user?.country,
    province: user?.province,
    postal_code: user?.postal_code,
    email: user?.email,
  });

  useEffect(() => {
    setData({
      full_name: user?.full_name,
      phone_number: user?.phone_number,
      photo_profile: user?.photo_profile,
      street: user?.street,
      city: user?.city,
      country: user?.country,
      province: user?.province,
      postal_code: user?.postal_code,
      email: user?.email,
    });
  }, [user]);

  const photo_profile_ref = useRef<HTMLInputElement>(null);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, files } = event.target;
    if (files) {
      setData((prevData) => ({
        ...prevData,
        [name]: files[0]
      }));
    } else {
      setData((prevData) => ({
        ...prevData,
        [name]: value,
      }));
    }
  };
  

  const handleEditProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    await run(async () => {
      try {
        const formData = new FormData();
        const fields: (keyof UpdateUserRequest)[] = [
          "full_name",
          "phone_number",
          "street",
          "city",
          "country",
          "province",
          "postal_code",
        ];
        for (const field of fields) {
          const value = data[field];
          if (typeof value === "string" && value.trim()) {
            formData.append(field, value);
          } else if (typeof value === "number") {
            formData.append(field, String(value));
          }
        }
        if (data.photo_profile instanceof File) {
          formData.append("photo_profile", data.photo_profile);
        }

        const response = await APIWithToken.patch("/users/current", formData);
        setUser(response.data.data);
        toast.success("Profile updated successfully");
      } catch (error) {
        console.error("Error updating profile:", error);
        const message = axios.isAxiosError(error)
          ? error.response?.data?.message || "Profile update failed."
          : error instanceof Error
            ? error.message
            : "Profile update failed.";
        toast.error(message);
      }
    });
  };
  
  

  return {
    data,
    isLoading,
    handleChange,
    handleEditProfile,
    photo_profile_ref,
  };
};

export default useEditProfile;
