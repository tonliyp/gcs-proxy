import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    // 获取bucket名称，如果没有设置则使用默认占位符
    const bucketName = 'questflow-llm-output';
    const { path } = await params;

    // 构建文件路径
    const filePath = path.join('/');

    // 构建GCS公开URL
    const gcsUrl = `https://storage.googleapis.com/${bucketName}/${filePath}`;

    // 发起代理请求到GCS
    const response = await fetch(gcsUrl, {
      method: 'GET',
      headers: {
        // 转发一些有用的请求头
        'User-Agent': request.headers.get('user-agent') || 'gcs-proxy',
      },
    });

    // 如果GCS返回错误状态码，直接返回相应的错误
    if (!response.ok) {
      return new NextResponse(
        JSON.stringify({
          error: 'File not found or access denied',
          status: response.status,
          statusText: response.statusText,
          path: filePath,
        }),
        {
          status: response.status,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
    }

    // 获取响应头
    const contentType = response.headers.get('content-type') || 'application/octet-stream';
    const contentLength = response.headers.get('content-length');
    const lastModified = response.headers.get('last-modified');
    const etag = response.headers.get('etag');

    // 构建响应头
    const responseHeaders: Record<string, string> = {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=3600', // 缓存1小时
    };

    if (contentLength) {
      responseHeaders['Content-Length'] = contentLength;
    }

    if (lastModified) {
      responseHeaders['Last-Modified'] = lastModified;
    }

    if (etag) {
      responseHeaders['ETag'] = etag;
    }

    // 返回流式响应
    return new NextResponse(response.body, {
      status: 200,
      headers: responseHeaders,
    });

  } catch (error) {
    console.error('代理请求失败:', error);

    return new NextResponse(
      JSON.stringify({
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
      }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
}

// 可选：支持HEAD请求用于检查文件是否存在
export async function HEAD(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const bucketName = 'questflow-llm-output';
    const filePath = (await params).path.join('/');
    const gcsUrl = `https://storage.googleapis.com/${bucketName}/${filePath}`;

    const response = await fetch(gcsUrl, {
      method: 'HEAD',
    });

    if (!response.ok) {
      return new NextResponse(null, {
        status: response.status,
      });
    }

    const responseHeaders: Record<string, string> = {};

    const contentType = response.headers.get('content-type');
    const contentLength = response.headers.get('content-length');
    const lastModified = response.headers.get('last-modified');
    const etag = response.headers.get('etag');

    if (contentType) responseHeaders['Content-Type'] = contentType;
    if (contentLength) responseHeaders['Content-Length'] = contentLength;
    if (lastModified) responseHeaders['Last-Modified'] = lastModified;
    if (etag) responseHeaders['ETag'] = etag;

    return new NextResponse(null, {
      status: 200,
      headers: responseHeaders,
    });

  } catch (error) {
    return new NextResponse(null, {
      status: 500,
    });
  }
}
