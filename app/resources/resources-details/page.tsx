import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  Calendar,
  User,
} from "lucide-react";

import styles from "./resources-details.module.css";
import FloatingButtons from "../../components/floatingButtons/FloatingButtons";

import {
  API_BASE_URL,
  IMAGE_BASE_URL,
} from "@/config/config";

type ResourceDetail = {
  id: number;
  resource_id: number;
  title: string | null;
  tag: string | null;
  tagColor: string | null;
  readTime: string | null;
  author: string | null;
  role: string | null;
  date: string | null;
  content: string | null;
  image: string | null;
};

type ResourceItem = {
  id: number;
  title: string | null;
  tag: string | null;
  tagColor: string | null;
  readTime: string | null;
  image: string | null;
  detail: ResourceDetail | null;
};

/**
 * Fetch a single resource together with its resource detail.
 *
 * Laravel endpoint:
 * GET /api/resource/{id}
 */
const getResourceDetails = async (
  id: string
): Promise<ResourceItem | null> => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/resource/${id}`,
      {
        cache: "no-store",
      }
    );

    if (!response.ok) {
      console.error(
        `Failed to fetch resource. Status: ${response.status}`
      );

      return null;
    }

    const data: ResourceItem = await response.json();

    return data;
  } catch (error) {
    console.error(
      "Error fetching resource details:",
      error
    );

    return null;
  }
};

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{
    id?: string | string[];
  }>;
}

const ResourcesDetails = async ({
  searchParams,
}: PageProps) => {
  /**
   * Get query parameters.
   *
   * URL example:
   * /resources/resources-details?id=1
   */
  const params = await searchParams;

  /**
   * Handle both:
   * id=1
   * and
   * id=["1"]
   */
  const id = Array.isArray(params.id)
    ? params.id[0]
    : params.id;

  /**
   * If no ID was provided.
   */
  if (!id) {
    return (
      <div className={styles.container}>
        <div className={styles.notFound}>
          <h2>Article not found</h2>

          <p>
            Please select an article from the
            resources page.
          </p>

          <Link
            href="/resources"
            className={styles.backBtn}
          >
            Back to Resources
          </Link>
        </div>
      </div>
    );
  }

  /**
   * Fetch the selected resource.
   */
  const resource = await getResourceDetails(id);

  /**
   * Resource does not exist.
   */
  if (!resource) {
    return (
      <div className={styles.container}>
        <div className={styles.notFound}>
          <h2>Article not found</h2>

          <p>
            The article you are looking for does not
            exist or could not be loaded.
          </p>

          <Link
            href="/resources"
            className={styles.backBtn}
          >
            Back to Resources
          </Link>
        </div>
      </div>
    );
  }

  /**
   * Resource exists but has no related detail.
   */
  if (!resource.detail) {
    return (
      <div className={styles.container}>
        <div className={styles.notFound}>
          <h2>Article details not found</h2>

          <p>
            This article exists, but its detailed
            content has not been added yet.
          </p>

          <Link
            href="/resources"
            className={styles.backBtn}
          >
            Back to Resources
          </Link>
        </div>
      </div>
    );
  }

  const detail = resource.detail;

  /**
   * Use the resource image first.
   * If it is not available, use the detail image.
   */
  const imagePath =
    resource.image || detail.image;

  /**
   * Format date if available.
   */
  const formattedDate = detail.date
    ? new Date(detail.date).toLocaleDateString(
        "en-US",
        {
          year: "numeric",
          month: "long",
          day: "numeric",
        }
      )
    : "";

  return (
    <div className={styles.container}>
      {/* =========================================
          HEADER
      ========================================== */}

      <div className={styles.header}>
        <div className={styles.bgCircle1}></div>
        <div className={styles.bgCircle2}></div>

        <div className={styles.headerContent}>
          {/* Back Button */}

          <Link
            href="/resources"
            className={styles.backLink}
          >
            <ArrowLeft size={16} />
            Back to Resources
          </Link>

          {/* Tag */}

          {resource.tag && (
            <div className={styles.tagWrapper}>
              <span
                className={`${styles.tag} ${
                  resource.tagColor
                    ? styles[resource.tagColor]
                    : ""
                }`}
              >
                {resource.tag}
              </span>
            </div>
          )}

          {/* Title */}

          <h1 className={styles.title}>
            {resource.title}
          </h1>

          {/* Article Meta */}

          <div className={styles.metaInfo}>
            {/* Date */}

            {formattedDate && (
              <div className={styles.metaItem}>
                <Calendar size={16} />

                <span>
                  {formattedDate}
                </span>
              </div>
            )}

            {/* Read Time */}

            {resource.readTime && (
              <div className={styles.metaItem}>
                <Clock size={16} />

                <span>
                  {resource.readTime}
                </span>
              </div>
            )}

            {/* Author */}

            {detail.author && (
              <div className={styles.metaItem}>
                <User size={16} />

                <span>
                  {detail.author}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* =========================================
          MAIN CONTENT
      ========================================== */}

      <div className={styles.mainContent}>
        {/* Article Image */}

        {imagePath && (
          <div className={styles.imageWrapper}>
            <Image
              src={`${IMAGE_BASE_URL}/${imagePath}`}
              alt={
                resource.title ||
                "Resource article"
              }
              width={1124}
              height={750}
              className={styles.articleImage}
              priority
            />
          </div>
        )}

        {/* Article Body */}

        <div className={styles.articleBody}>
          {detail.content ? (
            <div
              dangerouslySetInnerHTML={{
                __html: detail.content,
              }}
            />
          ) : (
            <p>
              No article content is available.
            </p>
          )}

          {/* =====================================
              AUTHOR FOOTER
          ====================================== */}

          <div className={styles.footerSection}>
            <div className={styles.authorInfo}>
              <div className={styles.authorAvatar}>
                {detail.author
                  ? detail.author
                      .charAt(0)
                      .toUpperCase()
                  : "A"}
              </div>

              <div className={styles.authorDetails}>
                <h4>
                  {detail.author ||
                    "Author"}
                </h4>

                {detail.role && (
                  <p>
                    {detail.role}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Buttons */}

      <FloatingButtons />
    </div>
  );
};

export default ResourcesDetails;
