import {
  Box,
  Button,
  createStandaloneToast,
  Flex,
  FormControl,
  FormErrorMessage,
  FormLabel,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalHeader,
  ModalOverlay,
  PortalManager,
  Select,
  Text,
} from "@chakra-ui/react";
import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation } from "@tanstack/react-query";
import { SubmitHandler, useForm } from "react-hook-form";
import * as Yup from "yup";
import { InferType } from "yup";
import { PermissionGuard } from "./PermissionGuard";
import { useAuth } from "./auth/AuthProvider";
import { EventDesignSystem } from "./events/designSystem";
import { Event } from "./events/events.type";
import { useEventQuery } from "./events/hooks/useEventQueries";
import useFetchAllUsers from "./users/hooks/useFetchAllUsers";
import { UserAPIResponse } from "./users/users.type";

const validationSchema = Yup.object().shape({
  reason: Yup.string().required("reason is required"),
  event_id: Yup.string().optional(),
  user_id: Yup.string().optional(),
  registered_on: Yup.string().optional(),
  position: Yup.string().optional(),
});

export type CreateUpdateRegistration = InferType<typeof validationSchema>;
export interface EventRegistrationAPIResponse extends CreateUpdateRegistration {
  event: Event;
  user: UserAPIResponse;
}

interface BasicEventModalRegProps {
  isOpen: boolean;
  title: string;
  actionName?: string;
  event: Event;
  onClose: () => void;
  onConfirm: (data: CreateUpdateRegistration) => any;
}

export default function BasicEventModalRegModal(
  props: BasicEventModalRegProps
) {
  const { isOpen, event, onConfirm, onClose } = props;

  const { user, hasPrivilegedOrgRole } = useAuth();
  const { data: selectedEvent } = useEventQuery(event.id, { enabled: isOpen });

  const { data: users } = useFetchAllUsers();
  const { toast } = createStandaloneToast();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateUpdateRegistration>({
    resolver: yupResolver(validationSchema) as any,
  });

  const { mutate, isPending } = useMutation({
    mutationFn: onConfirm,
    onError: (error: any) => {
      const ErrorMessage =
        error.message ??
        "There was an issue performing the action. If the problem persists, please contact support";
      toast({
        status: "error",
        title: "Server error!",
        position: "top-right",
        description: ErrorMessage,
      });
    },
    onSuccess: () => {
      onClose();
    },
  });

  const onSubmit: SubmitHandler<CreateUpdateRegistration> = (data) => {
    const targetEventId = selectedEvent?.id ?? event.id;
    const payload = hasPrivilegedOrgRole
      ? { ...data, event_id: targetEventId }
      : {
          ...data,
          event_id: targetEventId,
          user_id: user?.id as string,
        };
    mutate(payload);
  };

  return (
    <PortalManager>
      <Modal
        isOpen={isOpen}
        motionPreset="slideInBottom"
        onClose={onClose}
        blockScrollOnMount={true}
        size="xl"
      >
        <ModalOverlay
          bg="none"
          backdropFilter="auto"
          backdropInvert="20%"
          backdropBlur="2px"
        />
        <ModalContent zIndex={1400} borderRadius={8} py={3}>
          <ModalHeader
            w="100%"
            display="flex"
            flexDir="column"
            alignItems="center"
            borderBottom="1px dashed #EDEDED"
          >
            <Box
              w="60px"
              h="60px"
              alignSelf="center"
              bg="#BEE4F8CC"
              borderRadius={50}
              display="flex"
              justifyContent="center"
              alignItems="center"
            />
            <Text pt={1} textAlign="center" fontWeight={600} fontSize="25px">
              {event.title}
            </Text>
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody display="flex" flexDirection="column" gap={2}>
            <form onSubmit={handleSubmit(onSubmit)}>
              <PermissionGuard allowedRoles={["owner", "admin"]}>
                <FormControl isInvalid={!!errors.user_id}>
                  <FormLabel fontWeight="semibold" fontSize="md">
                    User
                  </FormLabel>
                  <Select placeholder="Select user" {...register("user_id")}>
                    {users?.map((u) => (
                      <option key={u.id} value={u.id}>
                        {[u.firstname, u.lastname].filter(Boolean).join(" ") ||
                          u.email}
                      </option>
                    ))}
                  </Select>
                  <FormErrorMessage>{errors.user_id?.message}</FormErrorMessage>
                </FormControl>
              </PermissionGuard>
              <FormControl marginY={4} isInvalid={!!errors.position}>
                <FormLabel>Position</FormLabel>
                <Input {...register("position")} />
              </FormControl>
              <FormControl marginY={4} isInvalid={!!errors.registered_on}>
                <FormLabel>Registered On</FormLabel>
                <Input {...register("registered_on")} type="date" />
              </FormControl>
              <FormControl marginY={4} isInvalid={!!errors.reason}>
                <FormLabel>Reason</FormLabel>
                <Input
                  {...register("reason")}
                  placeholder="Please provide your reason for joining"
                />
                <FormErrorMessage>{errors.reason?.message}</FormErrorMessage>
              </FormControl>

              <Flex mt={2} justifyContent="flex-end">
                <Button
                  mr={3}
                  bg={EventDesignSystem.primaryColor}
                  isDisabled={isPending}
                  isLoading={isPending}
                  spinnerPlacement="start"
                  loadingText="Processing"
                  type="submit"
                >
                  Register
                </Button>
                <Button onClick={onClose}>Close</Button>
              </Flex>
            </form>
          </ModalBody>
        </ModalContent>
      </Modal>
    </PortalManager>
  );
}
