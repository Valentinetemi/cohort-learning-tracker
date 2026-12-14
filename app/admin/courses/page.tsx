import { ConfirmSubmit } from "@/components/ConfirmSubmit";
import { requireAdmin } from "@/lib/auth";
import { STAGES } from "@/lib/constants";
import type { Course } from "@/lib/types";
import { deleteCourse, moveCourse } from "./actions";
import { CourseForm } from "./CourseForm";

export default async function AdminCoursesPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("courses").select("*").order("position").order("created_at");
  const courses = (data ?? []) as Course[];

  return (
    <div className="space-y-6">
      <details className="card p-4 sm:p-5">
        <summary className="cursor-pointer font-semibold text-brand-700">+ Add a course</summary>
        <div className="mt-4">
          <CourseForm />
        </div>
      </details>

      {STAGES.map((stage) => {
        const items = courses.filter((c) => c.stage === stage.id);
        return (
          <section key={stage.id} className="space-y-2">
            <h2 className="text-lg font-bold">{stage.label}</h2>
            {items.length === 0 && <p className="text-sm text-slate-500">No courses in this stage.</p>}
            {items.map((course, i) => (
              <div key={course.id} className="card p-4">
                <div className="flex items-start gap-3">
                  <div className="flex flex-col gap-1">
                    <form action={moveCourse}>
                      <input type="hidden" name="id" value={course.id} />
                      <input type="hidden" name="direction" value="up" />
                      <button disabled={i === 0} aria-label="Move up" className="btn-secondary h-8 w-8 p-0">↑</button>
                    </form>
                    <form action={moveCourse}>
                      <input type="hidden" name="id" value={course.id} />
                      <input type="hidden" name="direction" value="down" />
                      <button disabled={i === items.length - 1} aria-label="Move down" className="btn-secondary h-8 w-8 p-0">↓</button>
                    </form>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">
                      {course.title}
                      {course.is_optional && (
                        <span className="ml-2 rounded-full bg-violet-100 px-2 py-0.5 text-xs font-medium text-violet-800">Optional</span>
                      )}
                    </p>
                    <p className="text-xs text-slate-500">
                      {[course.provider, course.estimated_time].filter(Boolean).join(" · ")}
                    </p>
                    {course.url ? (
                      <a href={course.url} target="_blank" rel="noopener noreferrer" className="break-all text-xs text-brand-600 hover:underline">
                        {course.url}
                      </a>
                    ) : (
                      <p className="text-xs font-medium text-amber-700">No link yet</p>
                    )}
                    <details className="mt-3">
                      <summary className="cursor-pointer text-sm font-medium text-slate-600">Edit</summary>
                      <div className="mt-3 border-t border-slate-100 pt-3">
                        <CourseForm course={course} />
                        <form action={deleteCourse} className="mt-3 border-t border-slate-100 pt-3">
                          <input type="hidden" name="id" value={course.id} />
                          <ConfirmSubmit
                            message={`Delete “${course.title}”? Students' progress and notes for it will be deleted too.`}
                            className="btn-danger"
                          >
                            Delete course
                          </ConfirmSubmit>
                        </form>
                      </div>
                    </details>
                  </div>
                </div>
              </div>
            ))}
          </section>
        );
      })}
    </div>
  );
}
