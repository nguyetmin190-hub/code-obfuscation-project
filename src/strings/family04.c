/*
 * Mã nhóm mẫu: family04
 * Người phụ trách: Nga
 * Chức năng: Phân loại tam giác.
 * Hồ sơ và quy ước nhập/xuất: docs/families/family04.md
 */
#include <stdio.h>
#include <math.h>

static const unsigned char encoded_0[] = {236,207,200,201,192,135,215,207,198,206,135,211,198,202,135,192,206,198,196,167};
static const unsigned char encoded_1[] = {236,207,200,201,192,135,215,207,198,206,135,211,198,202,135,192,206,198,196,167};
static const unsigned char encoded_2[] = {243,198,202,135,192,206,198,196,135,195,194,210,167};
static const unsigned char encoded_3[] = {243,198,202,135,192,206,198,196,135,209,210,200,201,192,135,196,198,201,167};
static const unsigned char encoded_4[] = {243,198,202,135,192,206,198,196,135,209,210,200,201,192,167};
static const unsigned char encoded_5[] = {243,198,202,135,192,206,198,196,135,196,198,201,167};
static const unsigned char encoded_6[] = {243,198,202,135,192,206,198,196,135,211,207,210,200,201,192,167};
static const unsigned char encoded_7[] = {130,203,193,135,130,203,193,135,130,203,193,167};
static const unsigned char encoded_8[] = {226,213,213,200,213,157,135,227,210,135,203,206,194,210,135,195,198,210,135,209,198,200,135,204,207,200,201,192,135,207,200,215,135,203,194,173,167};
static const unsigned char encoded_9[] = {226,213,213,200,213,157,135,228,198,201,207,135,215,207,198,206,135,203,198,135,212,200,135,207,210,210,135,207,198,201,173,167};
static const unsigned char encoded_10[] = {236,194,211,135,214,210,198,157,135,130,212,173,167};
static const unsigned char *encoded_table[] = {encoded_0,encoded_1,encoded_2,encoded_3,encoded_4,encoded_5,encoded_6,encoded_7,encoded_8,encoded_9,encoded_10};
static const unsigned long encoded_sizes[] = {20,20,13,19,15,13,16,12,37,32,13};
static char decoded_table[11][37];
static int decoded_ready[11];
static const char *lab_string(unsigned index) {
    if (!decoded_ready[index]) {
        for (unsigned long i = 0; i < encoded_sizes[index]; i++) {
            decoded_table[index][i] = (char)(encoded_table[index][i] ^ 167);
        }
        decoded_ready[index] = 1;
    }
    return decoded_table[index];
}

#define EPS 1e-6

/* Hàm 1: So sánh hai số thực với ngưỡng sai số EPS. */
int is_equal(double x, double y) {
    double diff = x - y;
    if (diff < 0.0) {
        diff = -diff;
    }
    if (diff <= EPS) {
        return 1;
    }
    return 0;
}

/* Hàm 2: Sắp xếp ba cạnh tăng dần bằng vòng lặp for để phân tích CFG. */
void sort_sides(double sides[3]) {
    int i, j;
    for (i = 0; i < 2; i++) {
        for (j = i + 1; j < 3; j++) {
            if (sides[i] > sides[j]) {
                double temp = sides[i];
                sides[i] = sides[j];
                sides[j] = temp;
            }
        }
    }
}

/* Hàm 3: Phân loại tam giác theo độ dài ba cạnh a, b, c. */
const char* classify_triangle(double a, double b, double c) {
    double sides[3] = {a, b, c};
    sort_sides(sides);

    if (sides[0] <= 0.0) {
        return lab_string(0);
    }

    /* Chuẩn hóa bằng cách chia cả ba cạnh cho cạnh lớn nhất. */
    double x = sides[0] / sides[2];
    double y = sides[1] / sides[2];

    if (x <= (1.0 - y) + EPS) {
        return lab_string(1);
    }

    if (is_equal(x, 1.0)) {
        return lab_string(2);
    }

    int is_right = is_equal(x * x + y * y, 1.0);
    int is_isosceles = is_equal(x, y) || is_equal(y, 1.0);

    if (is_right && is_isosceles) {
        return lab_string(3);
    } else if (is_right) {
        return lab_string(4);
    } else if (is_isosceles) {
        return lab_string(5);
    } else {
        return lab_string(6);
    }
}

int main(void) {
    double a, b, c;

    if (scanf(lab_string(7), &a, &b, &c) != 3) {
        fprintf(stderr, lab_string(8));
        return 1;
    }

    if (!isfinite(a) || !isfinite(b) || !isfinite(c)) {
        fprintf(stderr, lab_string(9));
        return 1;
    }

    const char* result = classify_triangle(a, b, c);
    printf(lab_string(10), result);

    return 0;
}
