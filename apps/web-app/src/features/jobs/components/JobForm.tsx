import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type SubmitHandler } from "react-hook-form";
import { z } from "zod";

const jobSchema = z.object({
  title: z.string(),
  description: z.string(),
});

type JobFormField = z.infer<typeof jobSchema>;

const JobForm = () => {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<JobFormField>({
    defaultValues: { title: "", description: "" },
    resolver: zodResolver(jobSchema),
  });

  const onSubmit: SubmitHandler<JobFormField> = async (data) => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      console.log(data);
      throw new Error();
    } catch (error) {
      setError("title", {
        message: "Backend error title",
      });
    }
  };

  return (
    <form className="flex flex-col gap-2" onSubmit={handleSubmit(onSubmit)}>
      <input
        id="title"
        {...register("title")}
        type="text"
        placeholder="Title"
      ></input>
      {errors.title && (
        <div className="text-red-500">{errors.title.message}</div>
      )}
      <textarea
        {...register("description")}
        placeholder="Description"
      ></textarea>
      {errors.description && (
        <div className="text-red-500">{errors.description.message}</div>
      )}
      <button disabled={isSubmitting} className="btn" type="submit">
        {isSubmitting ? <p>Loading...</p> : <p>Submit</p>}
      </button>
    </form>
  );
};

export default JobForm;
