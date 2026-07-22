export async function apiHandler<T>(action: () => Promise<T>) {
  try {
    return Response.json(
      {
        success: true,
        data: await action(),
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    const err = error as Error;
    console.error("Projection API Error:", error);
    return Response.json(
      {
        success: false,
        message: err?.message ?? "Internal Server Error",
      },
      { status: 500 }
    );
  }
}
