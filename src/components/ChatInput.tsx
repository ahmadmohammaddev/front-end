import type { KeyboardEvent } from "react";
import { useForm } from "react-hook-form";
import { FaArrowUp } from "react-icons/fa";

type ChatFormData = {
  message: string;
};

export interface ChatInputProps {
  placeholder?: string;
  disabled?: boolean;
  onSend?: (message: string) => void | Promise<void>;
}

const ChatInput = ({
  placeholder = "Ask anything",
  disabled = false,
  onSend,
}: ChatInputProps) => {
  const { handleSubmit, register, reset, watch } = useForm<ChatFormData>({
    defaultValues: { message: "" },
  });
  const messageValue = watch("message", "");

  const validateInputAndSubmit = async ({ message }: ChatFormData) => {
    const trimmed = message.trim();
    if (!trimmed || disabled) {
      return;
    }

    await onSend?.(trimmed);
    reset({ message: "" });
  };
  const onSubmit = handleSubmit(validateInputAndSubmit);

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !disabled) {
      event.preventDefault();
      void onSubmit();
    }
  };

  return (
    <form
      onSubmit={onSubmit}
      className="relative w-full rounded-3xl border-2 border-gray-200 bg-white p-4"
    >
      <textarea
        {...register("message")}
        placeholder={placeholder}
        disabled={disabled}
        autoFocus
        rows={4}
        onKeyDown={handleKeyDown}
        className="w-full resize-none border-none bg-transparent pr-16 pb-12 text-base text-gray-800 outline-none placeholder:text-gray-400 focus:ring-0"
      />

      <button
        type="submit"
        disabled={!messageValue.trim() || disabled}
        aria-label="Send message"
        className="absolute bottom-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-gray-900 text-white font-bold transition-opacity hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <FaArrowUp />
      </button>
    </form>
  );
};

export default ChatInput;
