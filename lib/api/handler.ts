export async function apiHandler<T>(action: () => Promise<T>) {
  try {
    return Response.json(
      {
        success: true,
        data: await action(),
      },
      { status: 200 }
    );
  } catch (error: any) {
    return Response.json(
      {
        success: false,
        message: error?.message ?? "Internal Server Error",
      },
      { status: 500 }
    );
  }
}
